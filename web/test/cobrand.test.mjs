// University accent layer (web/shared/cobrand.css): contrast of every university's tokens, the
// accent never behind or as text, the EPFL copy, which pages load it, and no logos or images.
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

const web = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const pub = path.join(web, "../published");
const css = readFileSync(path.join(web, "shared/cobrand.css"), "utf8");
const code = css.replace(/\/\*[\s\S]*?\*\//g, "");
const walk = (d) => readdirSync(d).filter((f) => f !== ".DS_Store").flatMap((f) => {
  const p = path.join(d, f);
  return statSync(p).isDirectory() ? walk(p) : [p];
});

const block = (sel) => Object.fromEntries([...(code.match(new RegExp(`${sel.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\s*\\{([^}]*)\\}`))?.[1] ?? "").matchAll(/(--[\w-]+)\s*:\s*([^;]+);/g)].map((m) => [m[1], m[2].trim()]));
const house = Object.fromEntries([...readFileSync(path.join(web, "shared/tokens.css"), "utf8").matchAll(/(--[\w-]+)\s*:\s*(#[0-9A-Fa-f]{6})\s*;/g)].map((m) => [m[1], m[2]]));
const lin = (c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const lum = (h) => { const [r, g, b] = h.replace("#", "").match(/\w\w/g).map((x) => lin(parseInt(x, 16) / 255)); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m); return (x + 0.05) / (y + 0.05); };

const UNIS = ["unil", "epfl", "tuu"];
const PALETTE = {
  unil: { "--uni-accent": "#0037EB", "--uni-strong": "#0037EB", "--uni-on-strong": "#FFFFFF", "--uni-deep": "#002664", "--uni-tint": "#D6E7E4" },
  epfl: { "--uni-accent": "#FF0000", "--uni-strong": "#B51F1F", "--uni-on-strong": "#FFFFFF", "--uni-deep": "#413D3A", "--uni-tint": "#F6DAC9" },
  tuu: { "--uni-accent": "#E8492C", "--uni-strong": "#1F4464", "--uni-on-strong": "#FFFFFF", "--uni-deep": "#172D38", "--uni-tint": "#F4DAC7" },
};

test("one block per university with the agreed colours, and a default that changes nothing", () => {
  for (const id of UNIS) assert.deepEqual(block(`body[data-uni="${id}"]`), PALETTE[id], id);
  assert.deepEqual(block("body"), { "--uni-accent": "var(--sage)", "--uni-strong": "var(--sage)", "--uni-on-strong": "var(--ink)", "--uni-deep": "var(--ink)", "--uni-tint": "var(--cream)" });
  for (const t of ["--sage", "--sage-deep", "--terracotta", "--terracotta-deep", "--ink", "--cream", "--sand", "--font-head", "--font-body"])
    assert.ok(!new RegExp(`${t}\\s*:`).test(code), `cobrand.css does not redefine ${t}`);
  assert.ok(!/font-family|@font-face|@import|url\(/.test(code), "no font, import or image");
});

test("every university passes WCAG AA: 4.5:1 for text, 3:1 for the stripe", () => {
  for (const id of UNIS) {
    const u = PALETTE[id];
    const pairs = [
      ["--uni-on-strong on --uni-strong", u["--uni-on-strong"], u["--uni-strong"], 4.5],
      ["--uni-strong on cream", u["--uni-strong"], house["--cream"], 4.5],
      ["--uni-strong on sand", u["--uni-strong"], house["--sand"], 4.5],
      ["cream on --uni-deep", house["--cream"], u["--uni-deep"], 4.5],
      ["ink on --uni-tint", house["--ink"], u["--uni-tint"], 4.5],
      ["ink-soft on --uni-tint", house["--ink-soft"], u["--uni-tint"], 4.5],
      ["sage-deep wordmark on --uni-tint", house["--sage-deep"], u["--uni-tint"], 4.5],
      ["terracotta-deep on --uni-tint", house["--terracotta-deep"], u["--uni-tint"], 4.5],
      ["--uni-accent stripe against cream", u["--uni-accent"], house["--cream"], 3],
      ["switch knob on --uni-strong", u["--uni-on-strong"], u["--uni-strong"], 3],
    ];
    for (const [name, fg, bg, min] of pairs) assert.ok(ratio(fg, bg) >= min, `${id}: ${name} ${ratio(fg, bg).toFixed(2)} < ${min}`);
  }
});

test("the accent is decoration only: never a text colour, never behind text", () => {
  for (const decl of code.matchAll(/([\w-]+)\s*:\s*[^;{}]*var\(--uni-accent\)/g))
    assert.ok(!/^(color|-webkit-text-fill-color|fill|stroke)$/.test(decl[1]), `--uni-accent used as ${decl[1]}`);
  for (const rule of code.matchAll(/([^{}]+)\{([^}]*)\}/g)) {
    if (!/background[^;]*var\(--uni-accent\)/.test(rule[2])) continue;
    assert.ok(/::before/.test(rule[1]) && /content:\s*""/.test(rule[2]), `--uni-accent behind content in ${rule[1].trim()}`);
  }
  for (const rule of code.matchAll(/([^{}]+)\{([^}]*)\}/g))
    if (/background:\s*var\(--uni-strong\)/.test(rule[2]) && /color:/.test(rule[2])) assert.match(rule[2], /color:\s*var\(--uni-on-strong\)/, rule[1].trim());
});

test("the university demos load cobrand.css with their data-uni; the landing page and the other demos do not", () => {
  const pages = { unil: "unil/index.html", "unil-en": "unil/en/index.html", tuu: "tuu/index.html", "tuu-en": "tuu/en/index.html", epfl: "epfl/index.html" };
  for (const [name, p] of Object.entries(pages)) {
    const html = readFileSync(path.join(pub, p), "utf8");
    const id = name.split("-")[0];
    assert.match(html, new RegExp(`<body data-uni="${id}">`), `${p}: data-uni on body`);
    assert.match(html, /<html lang="(fr-CH|nl|en|fr)">/, `${p}: html lang untouched`);
    const at = (f) => html.indexOf(`href="${p.includes("/en/") ? "../" : ""}${f}"`);
    assert.ok(at("cobrand.css") > 0, `${p}: loads cobrand.css`);
    assert.ok(at("cobrand.css") < at("styles.css"), `${p}: cobrand.css before styles.css`);
    if (id !== "epfl") assert.ok(at("components.css") < at("cobrand.css"), `${p}: after components.css`);
    assert.match(html, /<meta name="robots" content="noindex/, `${p}: noindex`);
  }
  for (const p of ["index.html", "demo/index.html", "quivr/index.html", "quivr/en/index.html"]) {
    const html = readFileSync(path.join(pub, p), "utf8");
    assert.ok(!html.includes("cobrand.css") && !html.includes("data-uni"), `${p}: no accent layer`);
  }
  for (const d of ["", "demo", "quivr"]) assert.ok(!existsSync(path.join(pub, d, "cobrand.css")), `${d || "landing"}: no cobrand.css`);
  assert.ok(!readFileSync(path.join(pub, "index.html"), "utf8").includes("tuu"), "the landing page does not link to /tuu/");
});

test("published/epfl/cobrand.css is an exact copy, and is in the offline shell", () => {
  assert.equal(readFileSync(path.join(pub, "epfl/cobrand.css"), "utf8"), css);
  assert.match(readFileSync(path.join(pub, "epfl/sw.js"), "utf8"), /const SHELL = \[[^\]]*"cobrand\.css"/);
});

test("no logos and no new images in the three university demos", () => {
  const files = [...walk(path.join(web, "unil")), ...walk(path.join(web, "tuu")), ...walk(path.join(pub, "epfl"))];
  const images = files.filter((f) => /\.(png|jpe?g|gif|webp|avif|svg|ico)$/i.test(f)).map((f) => path.relative(pub, f));
  // EPFL: the app icons (CalmCampus) and the QR code to open the demo; nothing else.
  assert.deepEqual(images.sort(), ["epfl/config/qr/epfl.svg", "epfl/icons/apple-touch-icon.png", "epfl/icons/icon-192.png", "epfl/icons/icon-512.png", "epfl/icons/icon-maskable-512.png"]);
  for (const f of files.filter((f) => /\.(html|js|css)$/.test(f))) {
    const text = readFileSync(f, "utf8");
    const imgs = text.match(/<img\b/g) ?? [];
    // The two existing templates in EPFL's app.js: an optional logo image (unused, see below) and the QR code.
    assert.equal(imgs.length, f.endsWith(path.join("epfl", "app.js")) ? 2 : 0, `${f}: <img`);
    assert.ok(!/<svg[^>]*(aria-label|role="img")[^>]*>[^<]*(unil|epfl|tuu)/i.test(text), `${f}: no drawn university mark`);
  }
  assert.equal(JSON.parse(readFileSync(path.join(pub, "epfl/config/universities/epfl.json"), "utf8")).logo.image, null, "EPFL shows the text chip, no logo image");
});
