// Copies the TUU page (web/tuu/) to published/tuu/, file for file, then the shared house
// styles (web/shared/), and writes the English entry page published/tuu/en/index.html from
// index.html and strings.en.js. Static files only: no service worker, no bundling. Also
// refreshes the shared files of the landing page; touches no other demo.
//
//   npm run build:tuu
import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { copyShared } from "./build-shared.mjs";
import { tuuEntry } from "./entry-page.mjs";

const at = (p) => fileURLToPath(new URL(p, import.meta.url));
rmSync(at("../../published/tuu"), { recursive: true, force: true });
cpSync(at("../tuu"), at("../../published/tuu"), { recursive: true, filter: (f) => !f.endsWith(".DS_Store") });
copyShared("tuu");
mkdirSync(at("../../published/tuu/en"));
writeFileSync(at("../../published/tuu/en/index.html"), tuuEntry(readFileSync(at("../tuu/index.html"), "utf8")));
copyShared("landing");
console.log("built published/tuu");
