// The security headers in vercel.json (rule "/(.*)", every path of uni.calmcampus.app), and a
// guard on every published page: scripts stay strict ('self' only), so no page may need an
// inline script, an event-handler attribute or a script from another host.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const repo = path.join(path.dirname(fileURLToPath(import.meta.url)), "../..");
const vercel = JSON.parse(readFileSync(path.join(repo, "vercel.json"), "utf8"));
const rule = vercel.headers.find((h) => h.source === "/(.*)");
const headers = Object.fromEntries((rule?.headers ?? []).map((h) => [h.key, h.value]));

const CSP = "default-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self'; connect-src 'self'; manifest-src 'self'; worker-src 'self'; object-src 'none'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'";
const EXPECTED = {
  "Content-Security-Policy": CSP,
  "X-Frame-Options": "DENY",
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "no-referrer",
  "Permissions-Policy": "camera=(), microphone=(), geolocation=(), payment=(), usb=(), serial=(), hid=(), bluetooth=(), display-capture=(), accelerometer=(), gyroscope=(), magnetometer=(), interest-cohort=()",
  "Strict-Transport-Security": "max-age=63072000; includeSubDomains",
  "Cross-Origin-Opener-Policy": "same-origin",
  "Cross-Origin-Resource-Policy": "same-origin",
};

/** "a b; c d" -> { a: ["b"], c: ["d"] } */
const directives = (csp) => Object.fromEntries(csp.split(";").map((d) => d.trim()).filter(Boolean).map((d) => { const [k, ...v] = d.split(/\s+/); return [k.toLowerCase(), v]; }));

test('vercel.json sends every security header on "/(.*)" with the exact value', () => {
  assert.ok(rule, 'vercel.json has a "/(.*)" rule');
  for (const [k, v] of Object.entries(EXPECTED)) assert.equal(headers[k], v, k);
  assert.deepEqual(Object.keys(headers).sort(), Object.keys(EXPECTED).sort(), "no other header on the global rule");
});

test("the Content-Security-Policy is strict for scripts, framing, plugins, base and forms", () => {
  const d = directives(headers["Content-Security-Policy"] ?? "");
  assert.deepEqual(d["default-src"], ["'none'"]);
  assert.deepEqual(d["script-src"], ["'self'"], "script-src is exactly 'self': no 'unsafe-inline', 'unsafe-eval', host, *, data: or blob:");
  for (const k of ["frame-ancestors", "object-src", "base-uri", "form-action"]) assert.deepEqual(d[k], ["'none'"], k);
  for (const k of ["worker-src", "manifest-src", "connect-src", "font-src"]) assert.deepEqual(d[k], ["'self'"], k);
  // img-src also allows data: for the empty favicon <link rel="icon" href="data:,"> of UNIL and TUU.
  assert.deepEqual(d["img-src"], ["'self'", "data:"]);
  // style-src keeps 'unsafe-inline' only because of style="" attributes in the demos (see README).
  assert.deepEqual(d["style-src"], ["'self'", "'unsafe-inline'"]);
  for (const [k, v] of Object.entries(d)) for (const s of v) {
    if (k === "img-src" && s === "data:") continue;
    assert.ok(!/^(?:https?:|\*|blob:|data:|'unsafe-eval'|'unsafe-hashes'|'strict-dynamic')/i.test(s) && !s.includes("*"), `${k} allows ${s}`);
    assert.ok(/^'[a-z-]+'$/.test(s), `${k}: ${s} is not a keyword source`);
  }
});

test("frame protection and HSTS", () => {
  assert.equal(headers["X-Frame-Options"], "DENY");
  const max = Number(/max-age=(\d+)/.exec(headers["Strict-Transport-Security"] ?? "")?.[1]);
  assert.ok(max >= 31536000, `HSTS max-age ${max} is at least a year`);
});

test("the other header rules are unchanged: sw.js no-cache and X-Robots-Tag", () => {
  assert.equal(vercel.headers[0], rule, 'the global rule stays first and stays "/(.*)"');
  const sw = vercel.headers.find((h) => h.source === "/(.*)sw.js");
  assert.deepEqual(sw?.headers, [{ key: "Cache-Control", value: "no-cache" }]);
  for (const p of ["/", "/index.html", "/(demo|epfl|quivr|unil|tuu)(/.*)?"])
    assert.deepEqual(vercel.headers.find((h) => h.source === p)?.headers, [{ key: "X-Robots-Tag", value: "noindex, nofollow" }], p);
});

test("no published page needs 'unsafe-inline' or another host for scripts", () => {
  const pub = path.join(repo, "published");
  const pages = readdirSync(pub, { recursive: true }).filter((f) => f.endsWith(".html"));
  assert.ok(pages.length >= 9, `found ${pages.length} pages`);
  for (const f of pages) {
    const html = readFileSync(path.join(pub, f), "utf8");
    for (const [tag, attrs] of html.matchAll(/<script\b([^>]*)>/gi)) {
      const src = /\bsrc\s*=\s*["']?([^"'\s>]+)/i.exec(attrs)?.[1];
      assert.ok(src, `${f}: inline <script> without src: ${tag}`);
      assert.ok(!/^(?:[a-z][a-z0-9+.-]*:|\/\/)/i.test(src), `${f}: <script> from another host or scheme: ${src}`);
    }
    // Event-handler attributes inside tags (onclick=, onload=, ...), not text such as "on:".
    for (const [tag] of html.matchAll(/<[a-z][^>]*>/gi)) assert.ok(!/\son[a-z]+\s*=/i.test(tag), `${f}: event-handler attribute in ${tag}`);
    assert.ok(!/javascript:/i.test(html), `${f}: javascript: URL`);
  }
});
