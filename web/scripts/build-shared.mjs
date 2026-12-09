// Copies the shared house styles (web/shared/: tokens.css, components.css, fonts/) into each
// presentation page folder of published/: the landing page (published/), published/tuu/ and
// published/unil/. The university accent layer cobrand.css goes to the university demos only
// (tuu, unil), not to the landing page; published/epfl/cobrand.css is a hand copy, kept equal by
// test/cobrand.test.mjs. Each folder stays self contained, so the pages load nothing from another
// folder or host (CSP style-src 'self' and font-src 'self').
//
//   node scripts/build-shared.mjs            all three
//   import { copyShared } from "./build-shared.mjs"
import { cpSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";

const at = (p) => fileURLToPath(new URL(p, import.meta.url));
export const SHARED = ["tokens.css", "components.css", "fonts"];
export const UNI_ONLY = ["cobrand.css"];
export const TARGETS = { landing: "../../published", tuu: "../../published/tuu", unil: "../../published/unil" };

/** Copies the shared files into one target folder (a key of TARGETS). */
export function copyShared(target) {
  const dest = at(TARGETS[target] + "/");
  if (!existsSync(dest)) throw new Error(`missing ${dest}`);
  const files = target === "landing" ? SHARED : [...SHARED, ...UNI_ONLY];
  for (const f of files) cpSync(at(`../shared/${f}`), dest + f, { recursive: true, filter: (p) => !p.endsWith(".DS_Store") });
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  for (const t of Object.keys(TARGETS)) copyShared(t);
  console.log(`copied shared styles to ${Object.keys(TARGETS).join(", ")}`);
}
