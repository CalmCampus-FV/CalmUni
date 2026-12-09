// Copies the UNIL showcase (web/unil/: a staff-facing page with a mockup of CalmCampus inside
// UNIL Campus) to published/unil/, file for file, plus its link preview image
// (config/share/unil.png as share.png) and the shared house styles (web/shared/).
// Static files only, no service worker, no config: it is not the student PWA. Also refreshes
// the shared files of the landing page; touches no other demo.
//
//   npm run build:unil
import { cpSync, rmSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { copyShared } from "./build-shared.mjs";

const at = (p) => fileURLToPath(new URL(p, import.meta.url));
rmSync(at("../../published/unil"), { recursive: true, force: true });
cpSync(at("../unil"), at("../../published/unil"), { recursive: true, filter: (f) => !f.endsWith(".DS_Store") });
cpSync(at("../config/share/unil.png"), at("../../published/unil/share.png"));
copyShared("unil");
copyShared("landing");
console.log("built published/unil");
