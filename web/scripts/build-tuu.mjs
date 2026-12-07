// Copies the TUU draft (web/tuu/) to published/tuu/, file for file. Static files only:
// no service worker, no bundling. Touches no other demo.
//
//   npm run build:tuu
import { cpSync, rmSync } from "node:fs";
import { fileURLToPath } from "node:url";

const at = (p) => fileURLToPath(new URL(p, import.meta.url));
rmSync(at("../../published/tuu"), { recursive: true, force: true });
cpSync(at("../tuu"), at("../../published/tuu"), { recursive: true, filter: (f) => !f.endsWith(".DS_Store") });
console.log("built published/tuu");
