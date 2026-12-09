// UNIL showcase (web/unil/): the logic of the simulated cases and the wording rules.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";
import { CASES, outcome, weekScore } from "../unil/logic.js";

const dir = path.join(path.dirname(fileURLToPath(import.meta.url)), "../unil");
const html = readFileSync(path.join(dir, "index.html"), "utf8");
const js = readFileSync(path.join(dir, "app.js"), "utf8");
const logic = readFileSync(path.join(dir, "logic.js"), "utf8");
// Visible text only: drop comments, then tags (keep aria-label / alt / content values).
const noComments = (s) => s.replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|[^:])\/\/.*$/gm, "$1").replace(/<!--[\s\S]*?-->/g, "");
const text = [noComments(html), noComments(js), noComments(logic)].join("\n");

test("each case leads to what it promises", () => {
  const run = (id) => outcome(CASES[id].answers, CASES[id].previous);
  assert.equal(run("A"), "calm");
  assert.equal(run("B"), "gentle");
  assert.equal(run("C"), "support");
  assert.equal(run("D"), "calm");
  assert.equal(CASES.D.data.sleep, false, "D declines data access");
  for (const c of Object.values(CASES)) assert.deepEqual(Object.keys(c.data), ["sleep"], "sleep is the only phone data");
});

test("the demo uses sleep only, and the page says what the iPhone app is designed to read", () => {
  assert.ok(!/data-key="(steps|screen)"|switchRow\("(steps|screen)"/.test(js), "no steps or screen-time switch");
  assert.ok(!/Nombre de pas \(facultatif\)/.test(text));
  assert.ok(js.includes("Cette démo n’utilise que le sommeil. L’app iPhone est conçue pour lire aussi le temps d’écran et les pas, uniquement sur le téléphone, mais ce n’est pas encore dans la version actuelle de l’app."));
  assert.ok(html.includes("Dans cette démo, seul le sommeil peut être utilisé, comme contexte facultatif, et il ne change jamais le message. L’app iPhone est conçue pour lire aussi le temps d’écran et les pas, traités uniquement sur le téléphone. Ce n’est pas encore dans la version actuelle de l’app."));
  assert.ok(!/signes? de santé mentale/i.test(text), "no claim about signs of mental health, either way");
  assert.match(js, /ne change jamais le message/);
});

test("case C stays calm: one line, one link to the guide, the urgent numbers", () => {
  const support = js.match(/support: `([\s\S]*?)`,\n/)[1];
  assert.ok(!/attendre que ça aille plus mal/.test(text));
  assert.ok(!/serviceCard|svc-list/.test(support), "no list of service cards in the thanks sheet");
  assert.equal((support.match(/data-act="health"/g) || []).length, 1, "a single link to the guide");
  assert.match(support, /Voir le guide Santé et bien-être/);
  assert.match(support, /tel:144/);
  assert.match(support, /tel:\+41216922000">021 692 20 00/);
});

test("three 1 to 5 questions plus an optional note, never \"four\"", () => {
  assert.ok(!/quatre|sur 4\b/i.test(text), "no 'quatre questions', 'Question n sur 4' or 'quatre réponses'");
  assert.match(js, /Trois questions et une note facultative, moins d’une minute\./);
  assert.match(js, /Question \$\{i \+ 1\} sur 3/);
  assert.match(js, /"Note facultative"/);
  assert.match(js, /vos trois réponses suffisent/);
  assert.match(html, /Trois questions de 1 à 5 et une note facultative/);
});

test("reviewer notes and the optional note hint", () => {
  assert.match(html, /c’est un point de départ\. Les questions et le ton seraient choisis avec les psychologues de l’UNIL\./);
  assert.match(html, /tout le semestre, y compris les périodes plus chargées comme les examens, avec le même ton/);
  assert.match(js, /Quelque chose à ajouter/);
  assert.match(js, /par exemple un mal de tête ou du mal à vous lever/);
  assert.match(html, /Nous construirions le module, l’UNIL déciderait de l’intégration et validerait chaque texte\./);
  assert.match(js, /const URGENCES_URL = U \+ "urgences\.html"/);
});

test("phone data never changes the result, skipped questions do not count", () => {
  assert.equal(weekScore({}), null);
  assert.equal(outcome({}, []), "calm");
  assert.equal(weekScore({ now: 2, week: null, sleep: 3 }), 2.5);
  assert.equal(outcome({ now: 2, week: 2, sleep: 2 }, [{ low: true }]), "gentle", "two low weeks in a row is still gentle");
  assert.equal(outcome({ now: 2, week: 2, sleep: 2 }, [{ low: true }, { low: false }]), "gentle", "only the weeks just before count");
  assert.equal(outcome({ now: 2, week: 2, sleep: 2 }, [{ low: false }, { low: true }, { low: true }]), "support");
  assert.ok(!/data\.|sleepContext/.test(outcome.toString()), "outcome() reads answers and past weeks only");
});

test("French only, gentle wording, no claims", () => {
  for (const w of [/\b(Next|Back|Skip|Submit|Cancel|Close|Open|Start|Later|Settings|Example|Mockup|Welcome|Privacy)\b/,
    /burn-?out/i, /diagnos(?!tic et ne soigne pas)/i, /d[ée]tect/i, /\bGDPR\b|\bRGPD\b/, /intelligence artificielle|\bIA\b|\bAI\b/,
    /pilote|partenariat|utilisateurs|r[ée]compense|badge|s[ée]rie de|streak/i, /seconde/i, /urgent·e|alarm|danger|risque/i,
    /trouver (du |de l’|de l')?(soutien|aide)|guide vers l’aide/i, /signes? précoces?|early signs|stop(per)? (le )?burn/i, /\u2014/]) {
    assert.ok(!w.test(text), `forbidden wording ${w}`);
  }
  assert.ok(!/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u.test(text), "no emoji");
  assert.ok(!/!\s*</.test(html) && !/[a-zé]\s?!\s/i.test(html), "no exclamation marks in the page");
  assert.match(html, /moins d’une minute|<html lang="fr-CH">/);
  assert.match(js, /moins d’une minute/);
  assert.ok(!html.includes("×"), "no co-branding with UNIL");
  assert.match(html, /Ce n’est pas l’app officielle et CalmCampus n’est pas affilié à l’UNIL\./);
  assert.match(html, /<meta name="robots" content="noindex/);
  assert.match(html, /nLPD/);
});

test("the disclaimer, contact and footer are there", () => {
  const disc = "CalmCampus est un prototype. Nous sommes des étudiant·es, pas des professionnel·les de santé. CalmCampus ne pose pas de diagnostic et ne soigne pas. Nous vous conseillons vivement de parler à un médecin ou aux services de l’UNIL.";
  assert.ok(html.includes(disc) && js.includes(disc));
  assert.match(html, /mailto:helene@calmcampus\.app/);
  assert.match(html, /Florian Braùn/);
  const booking = '<a class="btn-ghost" href="https://calendar.app.google/NNy3jPpwusD2g5699" target="_blank" rel="noopener">Réserver un appel de 20 minutes</a>';
  assert.equal(html.split(booking).length, 2, "exactly one booking link, in a new tab");
  assert.ok(!/calendly|cal\.com|calendar\.app|réserver|prendre rendez-vous avec nous/i.test(html.replace(booking, "")), "no other booking link");
});

test("services link to unil.ch pages, in a new tab, with their language", () => {
  const urls = [...js.matchAll(/url: U \+ "([^"]+)"/g)].map((m) => m[1]);
  assert.equal(urls.length, 5);
  assert.match(js, /const U = "https:\/\/www\.unil\.ch\/unil\/fr\/home\/"/);
  assert.match(js, /target="_blank" rel="noopener noreferrer" hreflang="fr"/);
  assert.ok(!/https?:\/\/(?!www\.unil\.ch|uni\.calmcampus\.app|calendar\.app\.google\/NNy3jPpwusD2g5699")[a-z]/.test(text), "no other site is linked or loaded, except the booking link");
  assert.ok(!/fetch\(|XMLHttpRequest|localStorage|sendBeacon/.test(js), "no network, no storage");
});

test("published/unil is web/unil plus share.png and the shared house styles (npm run build:unil)", () => {
  const pubDir = path.join(dir, "../../published/unil");
  const own = readdirSync(dir).filter((f) => f !== ".DS_Store");
  const SHARED = ["components.css", "fonts", "tokens.css"]; // copied from web/shared, checked by shared.test.mjs
  assert.deepEqual(readdirSync(pubDir).filter((f) => f !== ".DS_Store" && !SHARED.includes(f)).sort(), [...own, "share.png"].sort());
  for (const f of own.filter((f) => !statSync(path.join(dir, f)).isDirectory())) assert.equal(readFileSync(path.join(pubDir, f), "utf8"), readFileSync(path.join(dir, f), "utf8"), f);
  assert.ok(readFileSync(path.join(pubDir, "share.png")).equals(readFileSync(path.join(dir, "../config/share/unil.png"))), "share.png");
});
