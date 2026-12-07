// TUU draft (web/tuu/): the config, every rendered screen and the wording rules.
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";
import * as config from "../tuu/config.js";
import { weekSummary } from "../tuu/logic.js";
import { SCREENS, initialState, renderFooter, renderIntro, renderNav, renderScreen } from "../tuu/screens.js";

const dir = path.join(path.dirname(fileURLToPath(import.meta.url)), "../tuu");
const pub = path.join(dir, "../../published");
const files = readdirSync(dir).filter((f) => f !== ".DS_Store");
const read = (f, d = dir) => readFileSync(path.join(d, f), "utf8");
const { questions, phoneData, support, copy } = config;

const BANNER = "Concept voor een gesprek met de TUU. Voorbeeld, geen echte app. De TUU heeft niets afgesproken of goedgekeurd.";
const DISCLAIMER = "Wij zijn studenten en geen medische professionals. CalmCampus stelt geen diagnose en behandelt niet. Bij zorgen raden we sterk aan een arts of de studentbegeleiding te spreken.";
const KEYS = { yesno: ["yes", "no"], scale5: ["low", "mid", "high"] };

// Every screen, and every question of the check-in.
const screens = SCREENS.flatMap(([id]) => (id === "checkin" ? questions.map((_, step) => [id, { ...initialState(config), step }]) : [[id, initialState(config)]]))
  .map(([id, state]) => ({ id, html: renderScreen(id, config, state) }));

test("at most 4 questions, with valid types and a text for every answer", () => {
  assert.ok(questions.length >= 1 && questions.length <= 4);
  assert.equal(new Set(questions.map((q) => q.id)).size, questions.length, "unique ids");
  for (const q of questions) {
    assert.ok(KEYS[q.type], `${q.id}: type must be yesno or scale5`);
    for (const k of KEYS[q.type]) assert.ok(q.week[k], `${q.id}: week.${k} is missing`);
    assert.ok(KEYS[q.type].includes(q.heavy), `${q.id}: heavy must be one of its answers`);
    if (q.type === "scale5") assert.equal(q.ends?.length, 2, `${q.id}: ends needs two texts`);
  }
  for (const s of screens.filter((x) => x.id === "checkin")) assert.match(s.html, /data-act="skip"/, "every question can be skipped");
});

test("a scale5 question works without other changes", () => {
  const q = { id: "x", type: "scale5", text: "Hoe?", ends: ["Laag", "Hoog"], heavy: "low", week: { low: "L", mid: "M", high: "H" } };
  const cfg = { ...config, questions: [q] };
  assert.equal((renderScreen("checkin", cfg, initialState(cfg)).match(/type="radio"/g)).length, 5);
  for (const [n, lead, line] of [[1, "heavy", "L"], [3, "mixed", "M"], [5, "light", "H"]]) {
    const w = weekSummary([q], { x: n }, [], {});
    assert.deepEqual([w.lead, w.answers], [lead, [line]]);
  }
});

test("Uw week: skipped questions and switched-off sources are left out", () => {
  const { sources } = initialState(config);
  const all = (pick) => Object.fromEntries(questions.map((q) => [q.id, pick(q)]));
  const off = Object.fromEntries(phoneData.map((s) => [s.id, false]));
  assert.deepEqual(weekSummary(questions, {}, phoneData, off), { lead: "none", answers: [], phone: [] });
  const w = weekSummary(questions, {}, phoneData, { ...sources, [phoneData[0].id]: false });
  assert.ok(!w.phone.includes(phoneData[0].week));
  assert.equal(w.phone.length, phoneData.length - 1);
  const heavy = all((q) => (q.type === "yesno" ? q.heavy : q.heavy === "low" ? 1 : 5));
  assert.equal(weekSummary(questions, heavy, phoneData, sources).lead, "heavy");
  assert.equal(weekSummary(questions, heavy, phoneData, off).lead, "heavy", "phone data never changes the opening line");
});

test("phone data: four sources, on by default, labelled as made-up examples and not built yet", () => {
  assert.deepEqual(phoneData.map((s) => s.id), ["slaap", "stappen", "schermtijd", "locatie"]);
  assert.ok(phoneData.every((s) => s.on === true));
  const html = screens.find((s) => s.id === "telefoon").html;
  assert.match(html, /verzonnen voorbeelden/);
  assert.match(html, /nog niet in de huidige versie van de app/);
  assert.equal(html.split(`class="tag">${copy.example}`).length - 1, phoneData.length);
});

test("the banner is on every screen, the disclaimer on the welcome and help screens", () => {
  assert.deepEqual([...new Set(screens.map((s) => s.id))], ["welkom", "checkin", "telefoon", "week", "hulp", "privacy"]);
  for (const s of screens) assert.ok(s.html.includes(BANNER), `${s.id}: banner`);
  for (const id of ["welkom", "hulp"]) assert.ok(screens.find((s) => s.id === id).html.includes(DISCLAIMER), `${id}: disclaimer`);
});

test("help is an option, without invented TUU contact details", () => {
  assert.match(screens.find((s) => s.id === "hulp").html, /Als u wilt, kunt u hier terecht/);
  for (const s of support) assert.ok(s.name && s.text && s.link, "name, text and link");
  assert.ok(!/@|mailto:|tel:/.test(JSON.stringify(support)), "no e-mail addresses or phone links");
});

test("wording: no claims, no clinical labels, no other universities, no dashes", () => {
  const strings = (v) => (typeof v === "string" ? [v] : v && typeof v === "object" ? Object.values(v).flatMap(strings) : []);
  // All config text (also text only shown for some answers), everything rendered, and the page itself.
  const text = [...strings([questions, phoneData, support, copy]), ...screens.map((s) => s.html), renderIntro(config), renderNav(config, "welkom"), renderFooter(config), read("index.html")]
    .join("\n").replaceAll(DISCLAIMER, "").replaceAll("113 Zelfmoordpreventie", "");
  for (const w of [/detect/i, /herken/i, /opspo/i, /signale/i, /signaal/i, /diagnos/i, /voorspel/i, /voorkom/i, /preventie/i, /burn-?\s?out/i, /depress/i,
    /vroege? (signalen|tekenen)/i, /stopt /i, /hulp (te )?zoeken/i, /zoekt? (sneller |eerder )?hulp/i,
    /pilot/i, /proefproject/i, /resultaten/i, /gebruikers/i, /partner/i, /klanten/i, /samenwerking/i,
    /quivr/i, /stuvo/i, /leuven/i, /\bunil\b/i, /epfl/i, /lausanne/i, /\b(je|jij|jou|jouw)\b/i]) {
    assert.ok(!w.test(text), `forbidden wording ${w}: ${text.match(w)?.[0]}`);
  }
  for (const f of files) assert.ok(!/[–—]/.test(read(f)), `${f}: en or em dash`);
  assert.match(renderFooter(config), /Florian Braùn en Hélène David.*calmcampus\.app/);
});

test("not public: noindex, not linked from any other page, no network and no storage", () => {
  assert.match(read("index.html"), /<meta name="robots" content="noindex">/);
  const pages = readdirSync(pub, { recursive: true }).filter((f) => f.endsWith(".html") && !f.startsWith("tuu"));
  assert.ok(pages.includes("index.html"));
  for (const f of pages) assert.ok(!/tuu/i.test(read(f, pub)), `${f} links to /tuu/`);
  assert.match(read("index.html"), /connect-src 'none'/);
  for (const f of files) assert.ok(!/fetch\(|XMLHttpRequest|localStorage|sessionStorage|indexedDB|document\.cookie|sendBeacon/.test(read(f)), `${f}: network or storage`);
});

test("published/tuu is the same as web/tuu (npm run build:tuu)", () => {
  assert.ok(existsSync(path.join(pub, "tuu")), "run npm run build:tuu");
  assert.deepEqual(readdirSync(path.join(pub, "tuu")).filter((f) => f !== ".DS_Store"), files);
  for (const f of files) assert.equal(read(f, path.join(pub, "tuu")), read(f), f);
});
