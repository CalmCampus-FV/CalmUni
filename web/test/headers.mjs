// The security headers that vercel.json sends on every path ("/(.*)"), for the local test
// servers, so the end-to-end runs see the same Content-Security-Policy as uni.calmcampus.app.
// Also a small static server for published/ and a guard that fails on any CSP violation.
import http from "node:http";
import { existsSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const repo = path.join(path.dirname(fileURLToPath(import.meta.url)), "../..");

/** The headers of the "/(.*)" rule in vercel.json, as an object. */
export function securityHeaders() {
  const rule = JSON.parse(readFileSync(path.join(repo, "vercel.json"), "utf8")).headers.find((h) => h.source === "/(.*)");
  if (!rule) throw new Error('vercel.json has no "/(.*)" header rule');
  return Object.fromEntries(rule.headers.map((h) => [h.key, h.value]));
}

const TYPES = {
  ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css",
  ".json": "application/json", ".webmanifest": "application/manifest+json", ".png": "image/png", ".svg": "image/svg+xml",
  ".ico": "image/x-icon", ".woff2": "font/woff2", ".txt": "text/plain; charset=utf-8",
};

/**
 * Serves dir (default published/) with the vercel.json security headers (or the headers given).
 * Resolves to the server; port 0 picks a free port.
 */
export async function serveWithHeaders({ dir = path.join(repo, "published"), port = 0, host = "127.0.0.1", headers = securityHeaders() } = {}) {
  const base = path.resolve(dir);
  const server = http.createServer((req, res) => {
    let p = decodeURIComponent(new URL(req.url, "http://x").pathname);
    if (p.endsWith("/")) p += "index.html";
    // Resolve inside the served folder only: anything outside it (../, a sibling folder) is a 404.
    const f = path.resolve(base, "." + path.posix.normalize(p));
    if (!f.startsWith(base + path.sep) || !existsSync(f) || statSync(f).isDirectory()) { res.writeHead(404, headers); return res.end(); }
    res.writeHead(200, { ...headers, "Content-Type": TYPES[path.extname(f)] ?? "application/octet-stream", "Cache-Control": "no-cache" });
    res.end(readFileSync(f));
  });
  await new Promise((resolve, reject) => { server.once("error", reject); server.listen(port, host, resolve); });
  return server;
}

export const CSP_TEXT = /Content Security Policy|Content-Security-Policy|Refused to/i;

/**
 * Fails on CSP violations in a browser context: any console message (error, warning or other)
 * about the policy, and every securitypolicyviolation event, which an init script pushes into
 * window.__csp and reports at once. Call the returned check() before closing the context: it
 * also asserts that window.__csp is empty on each open page.
 */
export async function cspGuard(context, fail) {
  await context.exposeBinding("__cspReport", (_src, v) => fail(`CSP violation: ${v}`));
  await context.addInitScript(() => {
    window.__csp = [];
    document.addEventListener("securitypolicyviolation", (e) => {
      const v = `${e.effectiveDirective} blocked ${e.blockedURI || "inline"} in ${e.sourceFile || e.documentURI}`;
      window.__csp.push(v);
      window.__cspReport?.(v);
    });
  });
  const watch = (page) => page.on("console", (m) => { if (CSP_TEXT.test(m.text())) fail(`console ${m.type()}: ${m.text()}`); });
  context.pages().forEach(watch);
  context.on("page", watch);
  return async function check() {
    for (const page of context.pages()) {
      if (page.isClosed()) continue;
      const left = await page.evaluate(() => window.__csp ?? []).catch(() => []);
      if (left.length) fail(`window.__csp is not empty: ${left.join("; ")}`);
    }
  };
}

/**
 * Wraps a Playwright browser type so that every context it makes (browser.newContext and
 * browser.newPage) gets cspGuard, and closing the context or the browser runs the check first.
 */
export function guardBrowserType(type, fail) {
  return {
    name: () => type.name(),
    async launch(opts) {
      const browser = await type.launch(opts);
      const checks = [];
      const guard = async (ctx) => {
        const check = await cspGuard(ctx, fail);
        checks.push(check);
        const close = ctx.close.bind(ctx);
        ctx.close = async (...a) => { await check(); return close(...a); };
        return ctx;
      };
      const newContext = browser.newContext.bind(browser);
      browser.newContext = async (o) => guard(await newContext(o));
      browser.newPage = async (o) => { const ctx = await browser.newContext(o); const p = await ctx.newPage(); p.close = async () => ctx.close(); return p; };
      const close = browser.close.bind(browser);
      browser.close = async (...a) => { for (const c of checks) await c(); return close(...a); };
      return browser;
    },
  };
}
