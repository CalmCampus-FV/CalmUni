// UNIL showcase (web/unil/): the logic of the simulated cases, both languages, every rendered
// part of the page and the phone, and the wording rules.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";
import { CASES, outcome, weekScore } from "../unil/logic.js";
import {
  LANGUAGES, QUESTION_KEYS, SERVICES, STRINGS, pickLanguage, renderBanner, renderFooter, renderHealth, renderHome, renderIntro,
  renderLang, renderOffer, renderQuestion, renderSheet, renderSim, renderThanks,
} from "../unil/views.js";
import { unilEntry } from "../scripts/entry-page.mjs";

const dir = path.join(path.dirname(fileURLToPath(import.meta.url)), "../unil");
const read = (f) => readFileSync(path.join(dir, f), "utf8");
const html = read("index.html");
const js = read("app.js");
const { fr, en } = STRINGS;

const DISCLAIMER = {
  fr: "CalmCampus est un prototype. Nous sommes des étudiant·es, pas des professionnel·les de santé. CalmCampus ne pose pas de diagnostic et ne soigne pas. Nous vous conseillons vivement de parler à un médecin ou aux services de l’UNIL.",
  en: "CalmCampus is a prototype. We are students, not medical professionals. CalmCampus does not diagnose or treat. We strongly suggest speaking to a doctor or the UNIL services.",
};

// A state like app.js keeps it, for a case.
const stateFor = (caseId, extra = {}) => ({ caseId, view: "home", cardDismissed: false, done: false, answers: { ...CASES[caseId].answers }, data: { ...CASES[caseId].data }, sheet: null, announce: "", ...extra });
// Every part of the page and every screen and sheet of the phone, for every case, in one language.
function renderAll(lang) {
  const S = STRINGS[lang];
  const out = [renderBanner(S), renderIntro(S), renderOffer(S), renderFooter(S), renderLang(lang)];
  for (const id of Object.keys(CASES)) {
    out.push(renderSim(S, id));
    for (const announce of ["", S.announce.later, S.announce.postponed]) out.push(renderHome(S, stateFor(id, { announce })));
    for (const done of [false, true]) out.push(renderHealth(S, stateFor(id, { done }), lang));
    for (let step = 0; step <= 4; step++) out.push(renderSheet(S, stateFor(id, { sheet: { step } })));
    for (const sleep of [true, false]) out.push(renderThanks(S, stateFor(id, { data: { sleep } })));
  }
  return out;
}
const strings = (v) => (typeof v === "string" ? [v] : v && typeof v === "object" ? Object.values(v).flatMap(strings) : []);
const RENDERED = Object.fromEntries(LANGUAGES.map((l) => [l, renderAll(l)]));
// Visible text: every string, everything rendered, and the static page (index.html or /unil/en/).
// Ids, classes, names and data-* attributes are code, not text, and are left out.
const visible = (l) => [...strings(STRINGS[l]), ...RENDERED[l], l === "fr" ? html : unilEntry(html)].join("\n").replace(/<!--[\s\S]*?-->/g, "")
  .replace(/\s(?:id|class|name|for|data-[\w-]+|aria-(?:labelledby|describedby))="[^"]*"/g, "");
const textOnly = (s) => s.replace(/<[^>]*>/g, " ").replace(/&amp;/g, "&");

test("each case leads to what it promises", () => {
  const run = (id) => outcome(CASES[id].answers, CASES[id].previous);
  assert.equal(run("A"), "calm");
  assert.equal(run("B"), "gentle");
  assert.equal(run("C"), "support");
  assert.equal(run("D"), "calm");
  assert.equal(CASES.D.data.sleep, false, "D declines data access");
  for (const c of Object.values(CASES)) assert.deepEqual(Object.keys(c.data), ["sleep"], "sleep is the only phone data");
  for (const l of LANGUAGES) for (const id of ["A", "B", "C"]) assert.ok(STRINGS[l].cases[id].sleepContext, `${l} ${id}: sleep context`);
  for (const l of LANGUAGES) assert.equal(STRINGS[l].cases.D.sleepContext, undefined, `${l}: D has no sleep data`);
});

test("the demo uses sleep only, and the page says what the iPhone app reads (steps) and what is planned (screen time)", () => {
  for (const l of LANGUAGES) for (const id of Object.keys(CASES)) {
    const h = renderHealth(STRINGS[l], stateFor(id), l);
    assert.equal((h.match(/role="switch"/g) || []).length, 1, `${l}: one switch`);
    assert.match(h, /data-key="sleep"/);
    assert.ok(!/data-key="(steps|screen)"/.test(h), "no steps or screen-time switch");
  }
  assert.ok(!/Nombre de pas \(facultatif\)/.test(visible("fr")));
  assert.ok(fr.guide.howItems.includes("Cette démo n’utilise que le sommeil. L’app iPhone lit aussi les pas, de façon facultative, uniquement sur le téléphone. Le temps d’écran est prévu."));
  assert.ok(en.guide.howItems.includes("This demo only uses sleep. The iPhone app also reads optional step data, only on the phone. Screen time is planned."));
  assert.ok(fr.page.sim.notes.includes("Dans cette démo, seul le sommeil peut être utilisé, comme contexte facultatif, et il ne change jamais le message. L’app iPhone lit aussi les pas, de façon facultative, uniquement sur le téléphone. Le temps d’écran est prévu."));
  assert.ok(en.page.sim.notes.includes("In this demo, only sleep can be used, as optional context, and it never changes the message. The iPhone app also reads optional step data, only on the phone. Screen time is planned."));
  assert.ok(!/signes? de santé mentale/i.test(visible("fr")), "no claim about signs of mental health, either way");
  assert.match(fr.guide.sleepDesc, /ne change jamais le message/);
  assert.match(en.guide.sleepDesc, /never changes the message/);
  for (const l of LANGUAGES) assert.ok(!/locali|location|GPS|\bno (sleep|steps)\b|(won't|will not) read/i.test(textOnly(visible(l))), `${l}: no location and no 'we will not read' lines`);
});

test("case C stays calm: one line, one link to the guide, the urgent numbers", () => {
  assert.ok(!/attendre que ça aille plus mal/.test(visible("fr")));
  for (const l of LANGUAGES) {
    const t = renderThanks(STRINGS[l], stateFor("C"));
    assert.match(t, /data-outcome="support"/);
    assert.ok(!/svc-list|class="svc"/.test(t), `${l}: no list of service cards in the thanks sheet`);
    assert.equal((t.match(/data-act="health"/g) || []).length, 1, `${l}: a single link to the guide`);
    assert.ok(t.includes(STRINGS[l].thanks.supportLink));
    assert.match(t, /href="tel:144">144</);
    assert.match(t, /tel:\+41216922000">021 692 20 00/);
  }
  assert.equal(fr.thanks.supportLink, "Voir le guide Santé et bien-être");
});

test("three 1 to 5 questions plus an optional note, never \"four\"", () => {
  assert.deepEqual(QUESTION_KEYS, ["now", "week", "sleep", "note"]);
  assert.ok(!/quatre|sur 4\b/i.test(visible("fr")), "no 'quatre questions', 'Question n sur 4' or 'quatre réponses'");
  assert.ok(!/\bfour\b|of 4\b/i.test(visible("en")));
  assert.equal(fr.card.text, "Trois questions et une note facultative, moins d’une minute. Vos réponses restent sur votre téléphone.");
  assert.equal(fr.sheet.step, "Question {n} sur 3");
  assert.equal(fr.sheet.noteStep, "Note facultative");
  assert.match(fr.thanks.noData, /vos trois réponses suffisent/);
  assert.match(fr.page.sim.notes[0], /Trois questions de 1 à 5 et une note facultative/);
  for (const l of LANGUAGES) for (let i = 0; i < 3; i++) assert.equal((renderQuestion(STRINGS[l], stateFor("A"), i).match(/type="radio"/g) || []).length, 5);
  assert.match(renderQuestion(en, stateFor("A"), 0), /Question 1 of 3/);
});

test("reviewer notes and the optional note hint", () => {
  assert.match(fr.page.sim.notes[0], /c’est un point de départ\. Les questions et le ton seraient choisis avec les psychologues de l’UNIL\./);
  assert.match(fr.page.sim.notes[1], /tout le semestre, y compris les périodes plus chargées comme les examens, avec le même ton/);
  assert.match(fr.questions.note.q, /Quelque chose à ajouter/);
  assert.match(fr.questions.note.hint, /par exemple un mal de tête ou du mal à vous lever/);
  assert.match(fr.page.points[1].text, /Nous construirions le module, l’UNIL déciderait de l’intégration et validerait chaque texte\./);
});

test("phone data never changes the result, skipped questions do not count", () => {
  assert.equal(weekScore({}), null);
  assert.equal(outcome({}, []), "calm");
  assert.equal(weekScore({ now: 2, week: null, sleep: 3 }), 2.5);
  assert.equal(outcome({ now: 2, week: 2, sleep: 2 }, [{ low: true }]), "gentle", "two low weeks in a row is still gentle");
  assert.equal(outcome({ now: 2, week: 2, sleep: 2 }, [{ low: true }, { low: false }]), "gentle", "only the weeks just before count");
  assert.equal(outcome({ now: 2, week: 2, sleep: 2 }, [{ low: false }, { low: true }, { low: true }]), "support");
  assert.ok(!/data\.|sleepContext/.test(outcome.toString()), "outcome() reads answers and past weeks only");
  for (const l of LANGUAGES) for (const id of Object.keys(CASES))
    assert.equal(/data-outcome="(\w+)"/.exec(renderThanks(STRINGS[l], stateFor(id, { data: { sleep: !CASES[id].data.sleep } })))[1], outcome(CASES[id].answers, CASES[id].previous), `${l} ${id}: sleep switch does not change the outcome`);
});

test("French stays French and gentle, no claims", () => {
  const text = visible("fr").replaceAll(DISCLAIMER.fr, "");
  for (const w of [/\b(Next|Back|Skip|Submit|Cancel|Close|Open|Start|Later|Settings|Example|Mockup|Welcome|Privacy)\b/,
    /burn-?out/i, /diagnos/i, /d[ée]tect/i, /\bGDPR\b|\bRGPD\b/, /intelligence artificielle|\bIA\b|\bAI\b/,
    /pilote|partenariat|utilisateurs|r[ée]compense|badge|s[ée]rie de|streak/i, /seconde/i, /urgent·e|alarm|danger|risque/i,
    /trouver (du |de l’|de l')?(soutien|aide)|guide vers l’aide/i, /signes? précoces?|early signs|stop(per)? (le )?burn/i, /\btuu\b/i]) {
    assert.ok(!w.test(text.replace(/aria-label="English"|lang="en"|>EN</g, "")), `forbidden wording ${w}: ${text.match(w)?.[0]}`);
  }
  assert.ok(fr.page.disclaimer === DISCLAIMER.fr);
  assert.match(fr.card.text, /moins d’une minute/);
  assert.match(html, /<html lang="fr-CH">/);
  assert.ok(!visible("fr").includes("×") && !visible("en").includes("×"), "no co-branding with UNIL");
  assert.equal(fr.page.banner.text, "à quoi CalmCampus pourrait ressembler dans UNIL Campus. Ce n’est pas l’app officielle et CalmCampus n’est pas affilié à l’UNIL.");
  assert.equal(fr.page.eyebrow, "Démo non officielle");
  assert.match(html, /<meta name="robots" content="noindex/);
  assert.match(fr.page.offer.privacy, /nLPD/);
  assert.equal(fr.page.offer.conditions, "Un test gratuit avec de vrais étudiant·es, aussi longtemps que l’UNIL le souhaite. Ensuite, éventuellement, une licence au prix fixé ensemble.");
});

test("English: plain and formal, the same meaning, no claims", () => {
  // Allowed: the disclaimer ("does not diagnose") and, by key, the conditions sentence. It is an
  // offer to UNIL ("a free test ... for as long as UNIL wishes"), kept conditional, and says nothing
  // about a test running or having happened; /\btest\b/ would otherwise flag it.
  const ALLOWED = [DISCLAIMER.en, en.page.offer.conditions];
  let text = visible("en");
  for (const a of ALLOWED) text = text.replaceAll(a, "");
  for (const w of [/detect/i, /diagnos/i, /predict/i, /prevent/i, /\bspot(s|ted|ting)?\b/i, /\bearly\b/i, /seek(s|ing)? help/i, /get(s)? (students|people) to/i,
    /pilot/i, /trial/i, /test period/i, /\btest(s|ed|ing)?\b/i, /\bresults?\b/i, /\busers?\b/i, /customers?/i, /partner/i, /burn-?out/i, /depress/i, /\bstop(s)? /i,
    /location|GPS/i, /no (sleep|steps)/i, /(won't|will not) read/i, /\btuu\b/i, /\bAI\b/, /streak|badge|reward/i]) {
    assert.ok(!w.test(text), `forbidden wording ${w}: ${text.match(w)?.[0]}`);
  }
  assert.equal(en.page.disclaimer, DISCLAIMER.en);
  assert.equal(`${en.page.banner.strong} ${en.page.banner.text}`, "Mockup: what CalmCampus could look like in UNIL Campus. This is not the official app and CalmCampus is not affiliated with UNIL.");
  assert.equal(en.page.eyebrow, "Unofficial demo");
  assert.equal(en.page.offer.conditions, "A free test with real students, for as long as UNIL wishes. After that, possibly, a licence at a price we agree together.");
});

test("every language: no dashes, no exclamation marks, no emoji, typographic apostrophes", () => {
  for (const l of LANGUAGES) {
    const t = textOnly(visible(l)).replace(/<!doctype html>/gi, "");
    assert.ok(!/[–—]/.test(t), `${l}: en or em dash`);
    assert.ok(!/!/.test(t), `${l}: exclamation mark`);
    assert.ok(!/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u.test(t), `${l}: emoji`);
    assert.ok(!/[a-z]'[a-z]/i.test(strings(STRINGS[l]).join("\n")), `${l}: straight apostrophe`);
  }
  for (const f of readdirSync(dir)) assert.ok(!/[–—]/.test(read(f)), `${f}: en or em dash`);
});

test("both languages have the same keys, the same placeholders and no empty strings", () => {
  const shape = (v, p = "") => (typeof v === "string" ? [[p, (v.match(/\{\w+\}/g) ?? []).sort().join()]] : Object.entries(v).flatMap(([k, x]) => shape(x, `${p}.${k}`)));
  const [a, b] = LANGUAGES.map((l) => shape(STRINGS[l]));
  assert.deepEqual(a.map((x) => x[0]), b.map((x) => x[0]), "same keys");
  assert.deepEqual(a.map((x) => x[1]), b.map((x) => x[1]), "same placeholders");
  for (const l of LANGUAGES) for (const s of strings(STRINGS[l])) assert.ok(s.trim(), `${l}: empty string`);
  for (const l of LANGUAGES) for (const s of SERVICES) assert.ok(STRINGS[l].services[s.id], `${l}: service ${s.id}`);
});

test("the disclaimer, contact and footer are there in both languages", () => {
  for (const l of LANGUAGES) {
    const S = STRINGS[l];
    assert.ok(renderFooter(S).includes(DISCLAIMER[l]), `${l}: footer`);
    assert.ok(renderHealth(S, stateFor("A"), l).includes(DISCLAIMER[l]), `${l}: phone, health guide`);
    assert.ok(renderThanks(S, stateFor("A")).includes(DISCLAIMER[l]), `${l}: phone, thanks`);
    assert.match(renderOffer(S), /mailto:helene@calmcampus\.app/);
    assert.match(renderFooter(S), /Florian Braùn/);
    const booking = `<a class="btn-ghost" href="https://calendar.app.google/NNy3jPpwusD2g5699" target="_blank" rel="noopener">${S.page.offer.booking}</a>`;
    assert.equal(renderOffer(S).split(booking).length, 2, `${l}: exactly one booking link, in a new tab`);
    assert.ok(!/calendly|cal\.com|calendar\.app|réserver|prendre rendez-vous avec nous|book a/i.test(renderOffer(S).replace(booking, "")), "no other booking link");
  }
  assert.match(js, /\$\("#stage-disc"\)\.textContent = S\.page\.disclaimer/, "the disclaimer under the phone");
  assert.equal(fr.page.offer.booking, "Réserver un appel de 20 minutes");
});

test("services link to unil.ch pages in the page's language, in a new tab, with that language shown", () => {
  assert.equal(SERVICES.length, 5);
  for (const l of LANGUAGES) {
    const h = renderHealth(STRINGS[l], stateFor("B"), l);
    const urls = [...h.matchAll(/class="ext" href="([^"]+)"/g)].map((m) => m[1]);
    assert.equal(urls.length, 6, `${l}: five services and the emergency page`);
    for (const u of urls) assert.ok(u.startsWith(`https://www.unil.ch/unil/${l}/home/`), u);
    assert.equal(h.split(`target="_blank" rel="noopener noreferrer" hreflang="${l}"`).length - 1, 6);
    assert.equal(h.split(`<span class="lang-tag" aria-hidden="true">${l.toUpperCase()}</span>`).length - 1, 6);
    assert.ok(h.includes(STRINGS[l].link.sr));
    // The French name is always shown in full; in English a name already ending in "(SASME)" or "(SOC)"
    // takes its gloss inside that bracket: "Consultations sociales (SASME, social counselling)".
    for (const s of SERVICES) {
      assert.ok(s.nameEn.startsWith(s.name.replace(/\)$/, "")), `${s.id}: the English name starts with the French name`);
      assert.ok(h.includes(`<h4 class="svc-h">${l === "en" ? s.nameEn : s.name}</h4>`), `${l}: ${s.name} keeps its name`);
    }
    for (const n of ["021 692 25 77", "consult.psy-unil@chuv.ch", "021 692 60 30", "021 692 21 30", "021 692 20 00", "0848 133 133", ">144<"]) assert.ok(h.includes(n), `${l}: ${n}`);
  }
  // English: the French name, then a short English gloss in brackets; French: the name alone.
  const GLOSSES = [
    "Accueil Santé (nursing consultations)",
    "Consultation psychothérapeutique (psychotherapy consultation)",
    "Consultations sociales (SASME, social counselling)",
    "Aides financières de l’UNIL (SASME, financial aid)",
    "Service d’orientation et carrières (SOC, vocational guidance and careers)",
  ];
  assert.deepEqual(SERVICES.map((s) => s.nameEn), GLOSSES);
  const guideEn = renderHealth(en, stateFor("B"), "en"), guideFr = renderHealth(fr, stateFor("B"), "fr");
  for (const g of GLOSSES) assert.ok(guideEn.includes(`<h4 class="svc-h">${g}</h4>`), `en guide: ${g}`);
  for (const s of SERVICES) assert.ok(guideFr.includes(`<h4 class="svc-h">${s.name}</h4>`), `fr guide: ${s.name} alone`);
  for (const g of GLOSSES) assert.ok(!visible("fr").includes(g), `fr: no gloss ${g}`);
  assert.ok(!/nursing|psychotherapy|counselling|financial aid|vocational/i.test(textOnly(visible("fr"))), "fr: no English gloss anywhere");
  for (const l of LANGUAGES) assert.ok(!/https?:\/\/(?!www\.unil\.ch|uni\.calmcampus\.app|calendar\.app\.google\/NNy3jPpwusD2g5699")[a-z]/.test(visible(l)), `${l}: no other site is linked or loaded, except the booking link`);
  for (const f of ["app.js", "views.js", "logic.js", "index.html"]) assert.ok(!/fetch\(|XMLHttpRequest|localStorage|sessionStorage|indexedDB|document\.cookie|sendBeacon|import\(/.test(read(f)), `${f}: no network, no storage`);
});

test("language: French by default, ?lang=en or /unil/en/ for English, one button for the other language", () => {
  assert.deepEqual(LANGUAGES, ["fr", "en"]);
  assert.equal(pickLanguage("", "fr"), "fr");
  assert.equal(pickLanguage("?cas=B&lang=en", "fr"), "en");
  assert.equal(pickLanguage("?lang=fr", "en"), "fr");
  assert.equal(pickLanguage("", "en"), "en");
  assert.equal(pickLanguage("?lang=de", "fr"), "fr");
  assert.match(renderLang("fr"), /<button type="button" class="lang" id="lang-toggle" lang="en" aria-label="English">.*EN<\/button>/);
  assert.match(renderLang("en"), /lang="fr" aria-label="Français">.*FR<\/button>/);
  const e = unilEntry(html);
  assert.match(e, /<html lang="en">/);
  assert.match(e, /<meta name="cc-lang" content="en">/);
  assert.match(e, /<title>Unofficial demo: a mockup of CalmCampus in UNIL Campus<\/title>/);
  assert.match(e, /<meta property="og:url" content="https:\/\/uni\.calmcampus\.app\/unil\/en\/">/);
  assert.match(e, /<meta property="og:locale" content="en_GB">\s*<meta property="og:locale:alternate" content="fr_CH">/);
  assert.match(e, /<meta name="robots" content="noindex/);
  assert.ok(!/<link[^>]*(?:href|src)="(?!\.\.\/|https:|data:)|<script[^>]*src="(?!\.\.\/)/.test(e), "every asset of /unil/en/ is one folder up");
  for (const k of ["document.documentElement.lang", "document.title", "og:title", "og:description", "og:locale", "og:image:alt", "twitter:title", "twitter:description", '".skip"', '"aria-label", S.page.stageLabel', '"#lang-toggle").focus()', "history.replaceState"])
    assert.ok(js.includes(k), `app.js updates ${k} when switching`);
  const rule = JSON.parse(readFileSync(path.join(dir, "../../vercel.json"), "utf8")).headers.find((h) => h.source.includes("unil"));
  for (const p of ["/unil/", "/unil/en/"]) assert.ok(new RegExp(`^${rule.source}$`).test(p), `${p} gets X-Robots-Tag`);
});

test("published/unil is web/unil plus share.png, the shared house styles and en/index.html (npm run build:unil)", () => {
  const pubDir = path.join(dir, "../../published/unil");
  const own = readdirSync(dir).filter((f) => f !== ".DS_Store");
  const SHARED = ["cobrand.css", "components.css", "fonts", "tokens.css"]; // copied from web/shared, checked by shared.test.mjs
  assert.deepEqual(readdirSync(pubDir).filter((f) => f !== ".DS_Store" && !SHARED.includes(f)).sort(), [...own, "en", "share.png"].sort());
  for (const f of own.filter((f) => !statSync(path.join(dir, f)).isDirectory())) assert.equal(readFileSync(path.join(pubDir, f), "utf8"), read(f), f);
  assert.ok(readFileSync(path.join(pubDir, "share.png")).equals(readFileSync(path.join(dir, "../config/share/unil.png"))), "share.png");
  assert.equal(readFileSync(path.join(pubDir, "en/index.html"), "utf8"), unilEntry(html), "en/index.html is generated from index.html");
});
