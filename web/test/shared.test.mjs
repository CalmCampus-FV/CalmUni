// Shared house styles (web/shared/): the copies in published/, the PWA tokens, contrast,
// and that the presentation pages (landing, UNIL, TUU) load nothing from another host.
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

const web = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const pub = path.join(web, "../published");
const shared = path.join(web, "shared");
const walk = (d, base = d) => readdirSync(d).filter((f) => f !== ".DS_Store").flatMap((f) => {
  const p = path.join(d, f);
  return statSync(p).isDirectory() ? walk(p, base) : [path.relative(base, p)];
}).sort();
const bytes = (p) => readFileSync(p);
const PAGES = { landing: pub, tuu: path.join(pub, "tuu"), unil: path.join(pub, "unil") };
const SHARED_FILES = walk(shared);
// The university accent layer: copied to the university demos (tuu, unil; epfl by hand), never to the landing page.
const UNI_ONLY = ["cobrand.css"];
const HOUSE_FILES = SHARED_FILES.filter((f) => !UNI_ONLY.includes(f));

const tokens = (css) => Object.fromEntries([...(css.match(/:root\s*\{([^}]*)\}/)?.[1] ?? "").replace(/\/\*[\s\S]*?\*\//g, "").matchAll(/(--[\w-]+)\s*:\s*([^;]+);/g)].map((m) => [m[1], m[2].trim()]));
const SHARED_TOKENS = tokens(readFileSync(path.join(shared, "tokens.css"), "utf8"));

test("web/shared has the tokens, the components and the two fonts with their licences", () => {
  assert.deepEqual(SHARED_FILES, ["cobrand.css", "components.css", "fonts/OFL-caprasimo.txt", "fonts/OFL-figtree.txt", "fonts/caprasimo-latin-400-normal.woff2", "fonts/figtree-latin-wght-normal.woff2", "tokens.css"]);
  for (const f of readdirSync(path.join(shared, "fonts"))) assert.ok(bytes(path.join(shared, "fonts", f)).equals(bytes(path.join(web, "src/fonts", f))), `${f} is the PWA's file`);
  assert.deepEqual(Object.keys(SHARED_TOKENS), ["--cream", "--sand", "--terracotta", "--terracotta-deep", "--sage", "--sage-deep", "--ink", "--ink-soft", "--line", "--radius", "--radius-sm", "--font-head", "--font-body"]);
});

test("the shared tokens are the PWA's tokens (source and the three published PWA demos)", () => {
  for (const f of ["src/styles.css", "../published/demo/styles.css", "../published/epfl/styles.css", "../published/quivr/styles.css"]) {
    const t = tokens(readFileSync(path.join(web, f), "utf8"));
    for (const [k, v] of Object.entries(SHARED_TOKENS)) assert.equal(t[k], v, `${f} ${k}`);
  }
});

test("published/, published/tuu/ and published/unil/ carry an exact copy of web/shared; cobrand.css only in the university demos", () => {
  for (const [name, dir] of Object.entries(PAGES))
    for (const f of name === "landing" ? HOUSE_FILES : SHARED_FILES) assert.ok(existsSync(path.join(dir, f)) && bytes(path.join(dir, f)).equals(bytes(path.join(shared, f))), `${name}: ${f} (run npm run build:shared)`);
  for (const f of UNI_ONLY) {
    assert.ok(!existsSync(path.join(pub, f)), `landing: no ${f}`);
    assert.ok(!readFileSync(path.join(pub, "index.html"), "utf8").includes(f), `landing does not load ${f}`);
    assert.ok(bytes(path.join(pub, "epfl", f)).equals(bytes(path.join(shared, f))), `epfl: ${f} is an exact copy`);
  }
});

test("house colours: text pairs pass WCAG AA 4.5:1", () => {
  const hex = (h) => h.match(/\w\w/g).map((x) => parseInt(x, 16) / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  const lum = (h) => { const [r, g, b] = hex(h); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
  const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m); return (x + 0.05) / (y + 0.05); };
  const T = Object.fromEntries(Object.entries(SHARED_TOKENS).map(([k, v]) => [k.slice(2), v.replace("#", "")]));
  for (const [fg, bg] of [["ink", "cream"], ["ink", "sand"], ["ink-soft", "cream"], ["ink-soft", "sand"], ["terracotta-deep", "cream"], ["terracotta-deep", "sand"],
    ["sage-deep", "cream"], ["ink", "terracotta"], ["ink", "sage"], ["cream", "ink"]]) {
    assert.ok(ratio(T[fg], T[bg]) >= 4.5, `${fg} on ${bg}: ${ratio(T[fg], T[bg]).toFixed(2)}`);
  }
});

test("presentation pages: fonts and styles only from their own folder, CSP allows exactly that", () => {
  const pages = [path.join(pub, "index.html"), ...["tuu", "unil"].flatMap((d) => [path.join(pub, d, "index.html"), path.join(pub, d, "en/index.html")]).filter(existsSync)];
  for (const p of pages) {
    const html = readFileSync(p, "utf8");
    assert.match(html, /font-src 'self'/, p);
    assert.match(html, /style-src 'self'[;"]/, p);
    // rel="alternate" only names the other language's address; it loads nothing.
    for (const ref of html.matchAll(/<(?:link|script)\b(?![^>]*rel="alternate")[^>]*(?:href|src)="([^"]+)"/g)) assert.ok(!/^(https?:)?\/\//.test(ref[1]), `${p}: ${ref[1]}`);
    for (const f of ["tokens.css", "components.css"]) assert.match(html, new RegExp(`href="(\\.\\./)?${f}"`), `${p} loads ${f}`);
  }
  for (const dir of Object.values(PAGES))
    for (const f of walk(dir).filter((f) => f.endsWith(".css") && !f.includes("/") ))
      for (const u of readFileSync(path.join(dir, f), "utf8").matchAll(/url\(\s*["']?([^)"']+)/g)) assert.ok(!/^(https?:)?\/\//.test(u[1]), `${f}: ${u[1]}`);
});

test("every file of the landing page, UNIL and TUU is used or there on purpose", () => {
  const ON_PURPOSE = /^(fonts\/OFL-[\w-]+\.txt|share\.png|en\/index\.html)$/; // licences; link preview (og:image); English entry page
  const own = { landing: ["index.html", "site.css", ...HOUSE_FILES], tuu: walk(PAGES.tuu), unil: walk(PAGES.unil) };
  for (const [name, dir] of Object.entries(PAGES)) {
    const text = own[name].filter((f) => /\.(html|css|js)$/.test(f)).map((f) => readFileSync(path.join(dir, f), "utf8")).join("\n");
    for (const f of own[name]) {
      if (f === "index.html" || ON_PURPOSE.test(f)) continue;
      const base = path.basename(f);
      assert.ok(text.includes(`"${f}"`) || text.includes(`"./${base}"`) || text.includes(`"../${f}"`) || text.includes(`("${f}")`) || text.includes(`"fonts/${base}"`), `${name}: ${f} is not referenced`);
    }
  }
});
