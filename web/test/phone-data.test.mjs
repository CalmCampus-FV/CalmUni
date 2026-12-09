// Phone data wording (decision of 8 and 9 Dec 2026): the iPhone app reads optional sleep and step
// data from Apple Health, only on the phone, in the current version; screen time is planned.
// No page may still say that reading phone data is not in the current version.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

const web = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const root = path.join(web, "..");
const walk = (d) => readdirSync(d).filter((f) => !["node_modules", "dist", ".DS_Store", "test"].includes(f)).flatMap((f) => {
  const p = path.join(d, f);
  return statSync(p).isDirectory() ? walk(p) : [p];
});
const TEXT = /\.(html|js|mjs|json|css|md|webmanifest)$/;
const files = [...walk(web), ...walk(path.join(root, "published"))].filter((f) => TEXT.test(f));

const OLD = [
  /planned and not in the current version/i,
  /not in the current version of the app/i,
  /pas encore dans la version actuelle/i,
  /prévue, mais pas encore/i,
  // Dutch, in a phone data context: "gepland ... nog niet in de huidige versie (van de app)".
  /(gepland|telefoongegevens|schermtijd)[^."]*nog niet in de huidige versie/i,
  /nog niet in de huidige versie van de app/i,
  // resultNote ("designed to read phone data ... and combine it with your answers") may stay: combining is the design.
  /designed to (also )?read (health data|screen time)/i,
  /conçue pour lire (aussi )?(le temps|les données de santé)/i,
  /ontworpen om gezondheidsgegevens/i,
  // The phone-data card's old "simulated" line named screen time as a source of the full app.
  /would come from the phone's own health and screen time data/i,
  /temps d'écran du téléphone, comparées/i,
  /schermtijdgegevens van de telefoon komen/i,
];

test("no file says that reading phone data is not in the current version yet", () => {
  assert.ok(files.length > 100, `scanned ${files.length} files`);
  for (const f of files) {
    const text = readFileSync(f, "utf8");
    for (const re of OLD) assert.ok(!re.test(text), `${path.relative(root, f)}: ${text.match(re)?.[0]}`);
  }
});

test("the general demo, EPFL and Quivr say what the iPhone app reads now and that screen time is planned", () => {
  const WANT = {
    en: "The iPhone app reads optional health data, such as sleep and steps, only on the phone. Screen time is planned. Here these are examples, not your real data.",
    fr: "L'app iPhone lit des données de santé facultatives, comme le sommeil et les pas, uniquement sur le téléphone. Le temps d'écran est prévu. Ici, ce sont des exemples, pas tes vraies données.",
    nl: "De iPhone-app leest optionele gezondheidsgegevens, zoals slaap en stappen, alleen op de telefoon. Schermtijd is gepland. Hier zijn het voorbeelden, niet je echte gegevens.",
  };
  const dirs = ["web/src/i18n", "published/demo/i18n", "published/epfl/i18n", "published/quivr/i18n"];
  for (const d of dirs) for (const f of readdirSync(path.join(root, d)).filter((f) => f.endsWith(".json"))) {
    const text = readFileSync(path.join(root, d, f), "utf8");
    assert.ok(text.includes(WANT[f.slice(0, 2)]), `${d}/${f}: welcome point`);
    assert.ok(/Screen time is planned\.|Le temps d'écran est prévu\.|Schermtijd is gepland\./.test(text), `${d}/${f}: screen time planned`);
  }
  const quivr = readFileSync(path.join(root, "published/quivr/config/universities/quivr.json"), "utf8");
  for (const l of ["en", "nl"]) assert.ok(quivr.includes(WANT[l]), `quivr.json ${l}`);
});
