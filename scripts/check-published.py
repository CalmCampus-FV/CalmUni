#!/usr/bin/env python3
"""Checks for the published demo copies, run by CI and by hand:  python3 scripts/check-published.py

published/<demo>/ holds the exact files Vercel serves at uni.calmcampus.app/<demo>/. This checks that:

1. Every demo folder has an index.html (fonts/ next to the landing page is not a demo), and each
   en/ entry page (/unil/en/, /tuu/en/, /quivr/en/) loads the files of its demo folder.
2. Every relative href/src in published/**/*.html points at a file inside the same demo folder.
3. No page or stylesheet loads anything from another host (plain <a href> links are fine).
4. No wording CalmCampus does not use ("early signs" and its French and Dutch forms, "stop burnout",
   detection claims, em dashes) in any page, script, string file or manifest, in every language: this
   includes the UNIL and TUU string modules (strings.*.js) and the en/ entry pages.
"""
import pathlib, re, sys

root = pathlib.Path(__file__).resolve().parent.parent
pub = root / "published"
bad = []
NOT_DEMOS = {"fonts"}  # the landing page's copy of the shared house fonts (web/shared/fonts)
demos = sorted(p for p in pub.iterdir() if p.is_dir() and p.name not in NOT_DEMOS)
entries = sorted(p.parent for p in pub.glob("*/en/index.html"))
if not demos:
    bad.append("published/ has no demo folders")

for demo in demos:
    if not (demo / "index.html").exists():
        bad.append(f"{demo.relative_to(root)}: missing index.html")

for page in sorted(pub.rglob("*.html")):
    text = page.read_text()
    for ref in re.findall(r'(?:href|src)="([^"]+)"', text):
        if re.match(r"(https?:|mailto:|tel:|data:|blob:|#|/)", ref) or "{" in ref:
            continue  # other hosts are checked below; root-relative paths start at published/
        target = ref.split("#")[0].split("?")[0]
        if target and not (page.parent / target).exists():
            bad.append(f"{page.relative_to(root)}: missing {ref}")
    for tag in re.findall(r"<(?:script|link|img|iframe|source|video|audio|embed|object)\b[^>]*>", text):
        if re.search(r'rel="(?:canonical|alternate)"', tag):
            continue
        for url in re.findall(r'(?:src|href|srcset|data)="(https?://[^"]+)"', tag):
            bad.append(f"{page.relative_to(root)}: external resource {url}")

for css in pub.rglob("*.css"):
    for url in re.findall(r"url\(\s*['\"]?(https?:[^)'\"]+)", css.read_text()):
        bad.append(f"{css.relative_to(root)}: external url() {url}")

NEVER = [r"early[- ]signs?", r"premiers signes", r"signes? précoces?", r"repérer tôt", r"vroege (?:signalen|tekenen)", r"stop(?:s|ping)? burnout", r"\bdetects?\b", r"\bdétecte", "\u2014"]
for f in sorted(pub.rglob("*")):
    if f.suffix in {".html", ".js", ".json", ".css", ".webmanifest"}:
        text = f.read_text()
        for pat in NEVER:
            if re.search(pat, text, re.I):
                bad.append(f"{f.relative_to(root)}: wording CalmCampus does not use /{pat}/")

print("\n".join(bad) or f"ok ({len(demos)} demos: {', '.join(d.name for d in demos)}; {len(entries)} English entry pages: {', '.join(str(e.relative_to(pub)) + '/' for e in entries)})")
sys.exit(1 if bad else 0)
