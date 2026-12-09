// Copies the TUU page (web/tuu/) to published/tuu/, file for file, then the shared house
// styles (web/shared/). Static files only: no service worker, no bundling. Also refreshes the
// shared files of the landing page; touches no other demo.
//
//   npm run build:tuu
import { cpSync, rmSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { copyShared } from "./build-shared.mjs";

const at = (p) => fileURLToPath(new URL(p, import.meta.url));
rmSync(at("../../published/tuu"), { recursive: true, force: true });
cpSync(at("../tuu"), at("../../published/tuu"), { recursive: true, filter: (f) => !f.endsWith(".DS_Store") });
copyShared("tuu");
copyShared("landing");
console.log("built published/tuu");
