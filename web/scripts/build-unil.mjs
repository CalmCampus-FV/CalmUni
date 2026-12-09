// Copies the UNIL showcase (web/unil/: a staff-facing page with a mockup of CalmCampus inside
// UNIL Campus) to published/unil/, file for file, plus its link preview image
// (config/share/unil.png as share.png), the shared house styles (web/shared/) and the English
// entry page published/unil/en/index.html, made from index.html and strings.en.js.
// Static files only, no service worker, no config: it is not the student PWA. Also refreshes
// the shared files of the landing page; touches no other demo.
//
//   npm run build:unil
import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { copyShared } from "./build-shared.mjs";
import { unilEntry } from "./entry-page.mjs";

const at = (p) => fileURLToPath(new URL(p, import.meta.url));
rmSync(at("../../published/unil"), { recursive: true, force: true });
cpSync(at("../unil"), at("../../published/unil"), { recursive: true, filter: (f) => !f.endsWith(".DS_Store") });
cpSync(at("../config/share/unil.png"), at("../../published/unil/share.png"));
copyShared("unil");
mkdirSync(at("../../published/unil/en"));
writeFileSync(at("../../published/unil/en/index.html"), unilEntry(readFileSync(at("../unil/index.html"), "utf8")));
copyShared("landing");
console.log("built published/unil");
