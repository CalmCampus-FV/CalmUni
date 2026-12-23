// The V8 to LCOV conversion of test/coverage.mjs, on a small source with known ranges.
import { test } from "node:test";
import assert from "node:assert/strict";
import { createCoverageCollector, executableLines, lineHits } from "./coverage.mjs";

const SRC = [
  "// a comment",            // 1: comment only
  "function f(x) {",         // 2
  "  if (x) {",              // 3
  "    return 1;",           // 4: inside the block that never ran
  "  }",                     // 5: inside the block that never ran
  "",                        // 6: blank
  "  /* note",               // 7: block comment
  "     still a note */",    // 8: block comment
  "  return 2; // done",     // 9
  "}",                       // 10
  "f(0); g(() => 0);",       // 11: partly in a function that never ran
].join("\n");
const at = (s) => SRC.indexOf(s);

test("executableLines skips blank and comment-only lines", () => {
  assert.deepEqual(executableLines(SRC).map((l) => l.line), [2, 3, 4, 5, 9, 10, 11]);
});

test("lineHits applies nested ranges from the widest: a block that never ran stays 0", () => {
  const functions = [
    { ranges: [{ startOffset: 0, endOffset: SRC.length, count: 1 }] },
    { ranges: [
      { startOffset: at("function f"), endOffset: at("}\nf(0)") + 1, count: 1 },
      { startOffset: at("{\n    return 1"), endOffset: at("  }\n") + 3, count: 0 },
    ] },
    { ranges: [{ startOffset: at("() => 0"), endOffset: at("() => 0") + 7, count: 0 }] },
  ];
  assert.deepEqual([...lineHits(SRC, functions)], [[2, 1], [3, 1], [4, 0], [5, 0], [9, 1], [10, 1], [11, 1]]);
});

test("without E2E_COVERAGE the collector changes nothing and writes nothing", () => {
  const c = createCoverageCollector(() => "web/src/app.js", "");
  const type = { launch: async () => ({}) };
  assert.equal(c.enabled, false);
  assert.equal(c.wrapChromium(type), type);
  assert.equal(c.writeLcov(), null);
});
