// JavaScript coverage from the Playwright end-to-end runs, as LCOV for SonarCloud. Chromium only
// (page.coverage is a Chromium feature). No dependency: V8's block coverage is turned into LCOV
// line hits here. The builds copy every .js file 1:1 (no bundling or minifying), so each served
// script maps to one repo file and the V8 offsets apply to that file as it is.
//
// Active only when E2E_COVERAGE names the LCOV file to write (relative to web/ or absolute), as in
// CI: E2E_COVERAGE=lcov-e2e.info npm run e2e. Without it, every function here changes nothing.
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const web = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const repo = path.join(web, "..");

/**
 * Line starts and ends (first and last non-blank character) of the executable lines of a source:
 * blank lines and lines that hold only a comment are left out, as SonarCloud does.
 */
export function executableLines(text) {
  const lines = [];
  let offset = 0;
  let inBlock = false;
  for (const [i, raw] of text.split("\n").entries()) {
    const line = raw.endsWith("\r") ? raw.slice(0, -1) : raw;
    const trimmed = line.trim();
    const start = offset + line.length - line.trimStart().length;
    offset += raw.length + 1;
    if (inBlock) {
      if (trimmed.includes("*/")) inBlock = false;
      continue;
    }
    if (!trimmed || trimmed.startsWith("//")) continue;
    if (trimmed.startsWith("/*")) {
      const close = trimmed.indexOf("*/", 2);
      if (close === -1) inBlock = true;
      if (close === -1 || !trimmed.slice(close + 2).trim()) continue;
    }
    lines.push({ line: i + 1, start, end: start + trimmed.length });
  }
  return lines;
}

/**
 * Hits per executable line from one V8 coverage entry (its functions and their ranges). The
 * ranges are applied from the widest to the narrowest, so a block that never ran (count 0)
 * inside a function that did run marks its own lines 0. A line gets a range's count only when
 * the range holds the whole line: a line that is only partly in a block keeps the outer count.
 */
export function lineHits(text, functions) {
  const lines = executableLines(text);
  const ranges = functions.flatMap((f) => f.ranges)
    .map((r) => ({ start: r.startOffset, end: r.endOffset, count: r.count }))
    .sort((a, b) => (b.end - b.start) - (a.end - a.start));
  const hits = new Map(lines.map((l) => [l.line, 0]));
  for (const r of ranges) {
    // The first line that starts inside the range (lines are in source order).
    let lo = 0;
    let hi = lines.length;
    while (lo < hi) { const mid = (lo + hi) >> 1; if (lines[mid].start < r.start) lo = mid + 1; else hi = mid; }
    for (let i = lo; i < lines.length && lines[i].start < r.end; i++) {
      if (lines[i].end <= r.end) hits.set(lines[i].line, r.count);
    }
  }
  return hits;
}

/**
 * A collector for the Chromium pages of one end-to-end run. urlToRepoPath(pathname) gives the
 * repo path ("web/src/app.js") of a served script, or null for anything else (axe-core, scripts
 * without a URL, other files).
 */
export function createCoverageCollector(urlToRepoPath, out = process.env.E2E_COVERAGE) {
  const enabled = Boolean(out);
  /** repo path -> (line -> highest hit count over every page) */
  const files = new Map();
  const sources = new Map();
  const source = (rel) => {
    if (!sources.has(rel)) sources.set(rel, readFileSync(path.join(repo, rel), "utf8"));
    return sources.get(rel);
  };

  function record(entries) {
    for (const entry of entries) {
      let pathname;
      try { pathname = new URL(entry.url).pathname; } catch { continue; }
      const rel = urlToRepoPath(pathname);
      if (!rel || !existsSync(path.join(repo, rel))) continue;
      const text = source(rel);
      // The offsets are those of the served script: use them only on the identical file.
      if (entry.source !== undefined && entry.source !== text) { console.warn(`coverage: ${entry.url} differs from ${rel}, skipped`); continue; }
      const merged = files.get(rel) ?? new Map();
      for (const [line, n] of lineHits(text, entry.functions)) merged.set(line, Math.max(merged.get(line) ?? 0, n));
      files.set(rel, merged);
    }
  }

  return {
    enabled,
    /** Chromium's browser type, with coverage on every page it opens (unchanged when not enabled). */
    wrapChromium(type) {
      if (!enabled) return type;
      return {
        name: () => type.name(),
        async launch(opts) {
          const browser = await type.launch(opts);
          const open = new Set();
          const collect = async (page) => {
            if (!open.delete(page) || page.isClosed()) return;
            try { record(await page.coverage.stopJSCoverage()); } catch { /* the page or browser is already gone */ }
          };
          const track = async (page) => {
            await page.coverage.startJSCoverage({ resetOnNavigation: false });
            open.add(page);
            const close = page.close.bind(page);
            page.close = async (...a) => { await collect(page); return close(...a); };
            return page;
          };
          const wrapContext = (ctx) => {
            const newPage = ctx.newPage.bind(ctx);
            ctx.newPage = async () => track(await newPage());
            const close = ctx.close.bind(ctx);
            ctx.close = async (...a) => { for (const p of ctx.pages()) await collect(p); return close(...a); };
            return ctx;
          };
          const newContext = browser.newContext.bind(browser);
          browser.newContext = async (o) => wrapContext(await newContext(o));
          browser.newPage = async (o) => {
            const ctx = await browser.newContext(o);
            const page = await ctx.newPage();
            const close = page.close;
            page.close = async (...a) => { await close(...a); await ctx.close(); };
            return page;
          };
          const close = browser.close.bind(browser);
          browser.close = async (...a) => { for (const p of [...open]) await collect(p); return close(...a); };
          return browser;
        },
      };
    },
    /** Writes the LCOV file (E2E_COVERAGE, or the path given). Does nothing when not enabled. */
    writeLcov(outPath = out) {
      if (!enabled) return null;
      const target = path.resolve(web, outPath);
      const records = [...files].sort(([a], [b]) => a.localeCompare(b)).map(([rel, hits]) => {
        const lines = [...hits].sort(([a], [b]) => a - b);
        return ["TN:", `SF:${rel}`, ...lines.map(([l, n]) => `DA:${l},${n}`), `LF:${lines.length}`, `LH:${lines.filter(([, n]) => n > 0).length}`, "end_of_record"].join("\n");
      });
      writeFileSync(target, records.length ? `${records.join("\n")}\n` : "");
      return { target, files: [...files].map(([rel, hits]) => ({ rel, lines: hits.size, covered: [...hits.values()].filter((n) => n > 0).length })) };
    },
  };
}
