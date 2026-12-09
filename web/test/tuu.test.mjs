// TUU concept (web/tuu/): the settings, both languages, every rendered screen and the wording rules.
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";
import * as settings from "../tuu/config.js";
import { LANGUAGES, STRINGS, configFor, pickLanguage } from "../tuu/i18n.js";
import { weekSummary } from "../tuu/logic.js";
import { SCREENS, initialState, renderFooter, renderIntro, renderLang, renderNav, renderScreen } from "../tuu/screens.js";
import { tuuEntry } from "../scripts/entry-page.mjs";

const dir = path.join(path.dirname(fileURLToPath(import.meta.url)), "../tuu");
const pub = path.join(dir, "../../published");
const files = readdirSync(dir).filter((f) => f !== ".DS_Store");
const read = (f, d = dir) => readFileSync(path.join(d, f), "utf8");
const CFG = Object.fromEntries(LANGUAGES.map((l) => [l, configFor(l)]));
const nl = CFG.nl;

const BANNER = {
  nl: "Onofficieel concept voor een gesprek met de TUU. Voorbeeld, geen echte app. De TUU heeft niets afgesproken of goedgekeurd.",
  en: "Unofficial concept for a conversation with the TUU. Example, not a real app. The TUU has not agreed to or approved anything.",
};
const DISCLAIMER = {
  nl: "Wij zijn studenten en geen medische professionals. CalmCampus stelt geen diagnose en behandelt niet. Bij zorgen raden we sterk aan een arts of de studentbegeleiding te spreken.",
  en: "We are students, not medical professionals. CalmCampus does not diagnose or treat. We strongly suggest speaking to a doctor or student support.",
};
const LINKS = ["https://tuu.nl/contact/", "https://tuu.nl/over-ons/bestuur-en-organisatie/", "https://www.113.nl/"];
const KEYS = { yesno: ["yes", "no"], scale5: ["low", "mid", "high"] };

// Every screen and every question of the check-in, in one language.
const screensOf = (cfg) => SCREENS.flatMap(([id]) => (id === "checkin" ? cfg.questions.map((_, step) => [id, { ...initialState(cfg), step }]) : [[id, initialState(cfg)]]))
  .map(([id, state]) => ({ id, html: renderScreen(id, cfg, state) }));
const SCREENS_OF = Object.fromEntries(LANGUAGES.map((l) => [l, screensOf(CFG[l])]));
const strings = (v) => (typeof v === "string" ? [v] : v && typeof v === "object" ? Object.values(v).flatMap(strings) : []);
// Everything a visitor can read in one language: every string (also those shown only for some
// answers), every rendered screen, the intro, nav, language button, footer, and the page itself.
const visible = (l) => [...strings(STRINGS[l]), ...SCREENS_OF[l].map((s) => s.html), renderIntro(CFG[l]), renderNav(CFG[l], "welkom"),
  renderLang(CFG[l]), renderFooter(CFG[l]), l === "nl" ? read("index.html") : tuuEntry(read("index.html"))].join("\n");
const textOnly = (s) => s.replace(/<[^>]*>/g, " ").replace(/&amp;/g, "&");

test("at most 4 questions, with valid types and a text for every answer in every language", () => {
  const { questions } = settings;
  assert.ok(questions.length >= 1 && questions.length <= 4);
  assert.deepEqual(questions.map((q) => q.id), ["studie", "slaap", "energie", "praten"]);
  assert.ok(questions.every((q) => q.type === "yesno" && q.heavy === "no"));
  for (const l of LANGUAGES) for (const q of CFG[l].questions) {
    assert.ok(KEYS[q.type], `${q.id}: type must be yesno or scale5`);
    assert.ok(q.text, `${l} ${q.id}: text`);
    for (const k of KEYS[q.type]) assert.ok(q.week[k], `${l} ${q.id}: week.${k} is missing`);
    assert.ok(KEYS[q.type].includes(q.heavy), `${q.id}: heavy must be one of its answers`);
    if (q.type === "scale5") assert.equal(q.ends?.length, 2, `${q.id}: ends needs two texts`);
  }
  for (const l of LANGUAGES) for (const s of SCREENS_OF[l].filter((x) => x.id === "checkin")) assert.match(s.html, /data-act="skip"/, "every question can be skipped");
  assert.equal(nl.questions[0].text, "Was uw studie deze week goed te doen, naast uw andere taken?");
});

test("a scale5 question works without other changes", () => {
  const q = { id: "x", type: "scale5", text: "Hoe?", ends: ["Laag", "Hoog"], heavy: "low", week: { low: "L", mid: "M", high: "H" } };
  const cfg = { ...nl, questions: [q] };
  assert.equal((renderScreen("checkin", cfg, initialState(cfg)).match(/type="radio"/g)).length, 5);
  for (const [n, lead, line] of [[1, "heavy", "L"], [3, "mixed", "M"], [5, "light", "H"]]) {
    const w = weekSummary([q], { x: n }, [], {});
    assert.deepEqual([w.lead, w.answers], [lead, [line]]);
  }
});

test("Uw week: skipped questions and switched-off sources are left out", () => {
  const { questions, phoneData } = nl;
  const { sources } = initialState(nl);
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

test("phone data: sleep and steps read by the iPhone app, screen time planned, all on by default here as made-up examples", () => {
  assert.deepEqual(settings.phoneData.map((s) => s.id), ["slaap", "stappen", "schermtijd"]);
  assert.ok(settings.phoneData.every((s) => s.on === true));
  const html = { nl: SCREENS_OF.nl.find((s) => s.id === "telefoon").html, en: SCREENS_OF.en.find((s) => s.id === "telefoon").html };
  assert.match(html.nl, /verzonnen voorbeelden/);
  assert.ok(html.nl.includes("De iPhone-app leest optionele gezondheidsgegevens, zoals slaap en stappen, alleen op de telefoon. Schermtijd is gepland."));
  assert.ok(html.nl.includes("De waarden hieronder zijn verzonnen voorbeelden. Dit voorbeeld leest niets van uw telefoon."));
  assert.ok(html.en.includes("The iPhone app reads optional health data, such as sleep and steps, only on the phone. Screen time is planned."));
  assert.ok(html.en.includes("Here these are examples, not your real data: the values below are made up, and this example reads nothing from your phone."));
  assert.equal(CFG.nl.copy.week.phoneNote, "Verzonnen waarden. Schermtijd is gepland.");
  assert.equal(CFG.en.copy.week.phoneNote, "Made-up values. Screen time is planned.");
  for (const l of LANGUAGES) assert.equal(html[l].split(`class="tag">${CFG[l].copy.example}`).length - 1, settings.phoneData.length, `${l}: every value is marked as an example`);
  for (const l of LANGUAGES) assert.ok(!/locati|GPS|\bno (sleep|steps)\b|(won't|will not) read/i.test(visible(l)), `${l}: no location and no 'we will not read' lines`);
});

test("the banner is on every screen, the disclaimer on the welcome and help screens, in both languages", () => {
  for (const l of LANGUAGES) {
    assert.equal(CFG[l].copy.banner, BANNER[l]);
    assert.equal(CFG[l].copy.disclaimer, DISCLAIMER[l]);
    assert.deepEqual([...new Set(SCREENS_OF[l].map((s) => s.id))], ["welkom", "checkin", "telefoon", "week", "hulp", "privacy"]);
    for (const s of SCREENS_OF[l]) assert.ok(s.html.includes(BANNER[l]), `${l} ${s.id}: banner`);
    for (const id of ["welkom", "hulp"]) assert.ok(SCREENS_OF[l].find((s) => s.id === id).html.includes(DISCLAIMER[l]), `${l} ${id}: disclaimer`);
  }
  assert.match(BANNER.en, /has not agreed to or approved anything/);
});

test("help is an option, without invented TUU contact details", () => {
  assert.match(SCREENS_OF.nl.find((s) => s.id === "hulp").html, /Als u wilt, kunt u hier terecht/);
  for (const l of LANGUAGES) for (const s of CFG[l].support) assert.ok(s.name && s.text && s.link, `${l}: name, text and link`);
  assert.ok(!/@|mailto:|tel:/.test(JSON.stringify([settings.support, STRINGS])), "no e-mail addresses or phone links");
  assert.deepEqual(nl.support.map((s) => s.name), ["Studieadviseur", "Mentoraat", "Studentenpastor", "Vertrouwenspersoon", "Huisarts of 113 Zelfmoordpreventie"]);
  assert.deepEqual(CFG.en.support.map((s) => s.name), ["Study adviser (Studieadviseur)", "Mentoring (Mentoraat)", "Student chaplain (Studentenpastor)",
    "Confidential adviser (Vertrouwenspersoon)", "GP or 113 Suicide Prevention (Huisarts of 113 Zelfmoordpreventie)"]);
  for (const l of LANGUAGES) assert.match(CFG[l].support[4].text, /113.*0800\s0113.*112\./);
});

test("support links: only Mentoraat and Studentenpastor are still unlinked, the rest go to the checked public pages", () => {
  assert.deepEqual(settings.support.filter((s) => s.link === "#").map((s) => s.id), ["mentoraat", "studentenpastor"]);
  for (const s of settings.support.filter((x) => x.link !== "#")) assert.ok(LINKS.includes(s.link), `${s.id}: ${s.link}`);
  assert.deepEqual(settings.support.filter((s) => s.link !== "#").map((s) => s.link), LINKS);
  for (const l of LANGUAGES) {
    const html = SCREENS_OF[l].find((s) => s.id === "hulp").html;
    assert.equal(html.split('target="_blank" rel="noopener noreferrer" hreflang="nl"').length - 1, LINKS.length, `${l}: every link opens in a new tab`);
    assert.equal(html.split(CFG[l].copy.help.noLink).length - 1, 2);
    assert.equal(html.split(`>${CFG[l].copy.help.link}<`).length - 1, LINKS.length);
  }
  // The linked pages are Dutch: the English page says so, the Dutch page does not need to.
  const en = SCREENS_OF.en.find((s) => s.id === "hulp").html;
  assert.equal(en.split('<span class="lang-tag" aria-hidden="true">NL</span>').length - 1, LINKS.length);
  assert.equal(en.split("(in Dutch, opens in a new tab)").length - 1, LINKS.length);
  assert.ok(!SCREENS_OF.nl.find((s) => s.id === "hulp").html.includes("lang-tag"));
  assert.equal(CFG.en.copy.help.noLink, "Link not added yet");
  assert.equal(CFG.en.copy.help.draft, "Links to public pages. The TUU has not confirmed this list.");
});

test("both languages have the same keys, the same placeholders and no empty strings", () => {
  const shape = (v, p = "") => (typeof v === "string" ? [[p, (v.match(/\{\w+\}/g) ?? []).sort().join()]] : Object.entries(v).flatMap(([k, x]) => shape(x, `${p}.${k}`)));
  const [a, b] = LANGUAGES.map((l) => shape(STRINGS[l]));
  assert.deepEqual(a.map((x) => x[0]), b.map((x) => x[0]), "same keys");
  assert.deepEqual(a.map((x) => x[1]), b.map((x) => x[1]), "same placeholders");
  for (const l of LANGUAGES) for (const s of strings(STRINGS[l])) assert.ok(s.trim(), `${l}: empty string`);
  for (const l of LANGUAGES) for (const id of settings.questions.map((q) => q.id)) assert.ok(STRINGS[l].questions[id], `${l}: question ${id}`);
});

test("language: Dutch by default, ?lang=en or /tuu/en/ for English, one button for the other language", () => {
  assert.deepEqual(LANGUAGES, ["nl", "en"]);
  assert.equal(pickLanguage("", "nl"), "nl");
  assert.equal(pickLanguage("?lang=en", "nl"), "en");
  assert.equal(pickLanguage("?lang=nl", "en"), "nl");
  assert.equal(pickLanguage("", "en"), "en");
  assert.equal(pickLanguage("?lang=fr", "nl"), "nl");
  assert.match(renderLang(nl), /<button type="button" class="lang" id="lang-toggle" lang="en" aria-label="English">.*EN<\/button>/);
  assert.match(renderLang(CFG.en), /lang="nl" aria-label="Nederlands">.*NL<\/button>/);
  assert.match(read("index.html"), /<html lang="nl">/);
  const en = tuuEntry(read("index.html"));
  assert.match(en, /<html lang="en">/);
  assert.match(en, /<meta name="cc-lang" content="en">/);
  assert.match(en, /<title>CalmCampus: concept for a conversation<\/title>/);
  assert.match(en, /<meta property="og:locale" content="en_GB">\s*<meta property="og:locale:alternate" content="nl_NL">/);
  assert.ok(!/(?:href|src)="(?!\.\.\/|#|data:)/.test(en), "every asset of /tuu/en/ is one folder up");
  const app = read("app.js");
  for (const k of ["document.documentElement.lang", "document.title", "og:title", "og:description", "og:locale", "twitter:title", "twitter:description", '".skip"', "aria-label", '"#lang-toggle").focus()', "history.replaceState"])
    assert.ok(app.includes(k), `app.js updates ${k} when switching`);
});

test("adult students: formal u in Dutch, nothing that assumes a young or full-time student in either language", () => {
  const text = { nl: textOnly(visible("nl")), en: textOnly(visible("en")) };
  for (const w of [/\bje\s/i, /\bje\b/i, /\bjij\b/i, /\bjou\b/i, /\bjouw\b/i, /\bjullie\b/i, /studentenleven/i, /\bkot\b/i, /ouders/i, /feest/i, /eerstejaars/i, /college missen/i])
    assert.ok(!w.test(text.nl), `nl ${w}: ${text.nl.match(w)?.[0]}`);
  for (const w of [/student life/i, /\bdorm/i, /parents/i, /\bpart(y|ies)\b/i, /fresh(man|er)/i, /first[- ]year/i, /(missing|skip(ping)?) (lectures|classes)/i, /\bguys\b/i, /\bawesome\b/i])
    assert.ok(!w.test(text.en), `en ${w}: ${text.en.match(w)?.[0]}`);
  for (const l of LANGUAGES) assert.ok(!/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u.test(text[l]), `${l}: emoji`);
  assert.match(nl.questions[0].text, /naast uw andere taken\?$/);
  assert.match(CFG.en.questions[0].text, /alongside your other responsibilities\?$/);
});

test("wording: no claims, no clinical labels, no other universities, no dashes, no exclamation marks", () => {
  // Dutch: the disclaimer ("geen diagnose") and the name "113 Zelfmoordpreventie" are the only allowed uses.
  const nlText = visible("nl").replaceAll(DISCLAIMER.nl, "").replaceAll("113 Zelfmoordpreventie", "");
  for (const w of [/detect/i, /herken/i, /opspo/i, /signale/i, /signaal/i, /diagnos/i, /voorspel/i, /voorkom/i, /preventie/i, /burn-?\s?out/i, /depress/i,
    /vroege? (signalen|tekenen)/i, /stopt /i, /hulp (te )?zoeken/i, /zoekt? (sneller |eerder )?hulp/i,
    /pilot/i, /proefproject/i, /proefperiode/i, /testperiode/i, /\bgetest\b/i, /goedgekeurd door/i, /in samenwerking/i,
    /resultaten/i, /gebruikers/i, /partner/i, /klanten/i, /samenwerking/i,
    /quivr/i, /stuvo/i, /leuven/i, /\bunil\b/i, /epfl/i, /lausanne/i, /\b(je|jij|jou|jouw)\b/i]) {
    assert.ok(!w.test(nlText), `nl forbidden wording ${w}: ${nlText.match(w)?.[0]}`);
  }
  // English: the disclaimer ("does not diagnose") and the proper name "113 Suicide Prevention" (with its Dutch
  // name in brackets) are the only allowed uses.
  const enText = visible("en").replaceAll(DISCLAIMER.en, "").replaceAll("113 Suicide Prevention", "").replaceAll("113 Zelfmoordpreventie", "");
  for (const w of [/detect/i, /diagnos/i, /predict/i, /prevent/i, /\bspot(s|ted|ting)?\b/i, /\bearly\b/i, /seek(s|ing)? help/i, /get(s)? (students|people) to/i,
    /pilot/i, /trial/i, /test period/i, /\btest(s|ed|ing)?\b/i, /\bresults?\b/i, /\busers?\b/i, /customers?/i, /partner/i, /burn-?out/i, /depress/i, /\bstop(s)? /i,
    /location|GPS/i, /no (sleep|steps)/i, /(won't|will not) read/i, /approved by/i, /in collaboration/i,
    /quivr/i, /stuvo/i, /leuven/i, /\bunil\b/i, /epfl/i, /lausanne/i]) {
    assert.ok(!w.test(enText), `en forbidden wording ${w}: ${enText.match(w)?.[0]}`);
  }
  for (const l of LANGUAGES) {
    const t = textOnly(visible(l));
    assert.ok(!/[–—]/.test(t), `${l}: en or em dash`);
    assert.ok(!/!/.test(t.replace(/<!--[\s\S]*?-->|<!doctype html>/gi, "")), `${l}: exclamation mark`);
    assert.ok(!/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u.test(t), `${l}: emoji`);
  }
  for (const f of files.filter((f) => !statSync(path.join(dir, f)).isDirectory())) assert.ok(!/[–—]/.test(read(f)), `${f}: en or em dash`);
  assert.match(renderFooter(nl), /Florian Braùn en Hélène David.*calmcampus\.app/);
  assert.match(renderFooter(CFG.en), /Florian Braùn and Hélène David.*calmcampus\.app/);
  assert.match(nl.copy.help.draft, /De TUU heeft deze lijst niet bevestigd\./);
});

test("not public: noindex, not linked from any other page, covered by the vercel.json rule, no network and no storage", () => {
  assert.match(read("index.html"), /<meta name="robots" content="noindex">/);
  assert.match(tuuEntry(read("index.html")), /<meta name="robots" content="noindex">/);
  const pages = readdirSync(pub, { recursive: true }).filter((f) => f.endsWith(".html") && !f.startsWith("tuu"));
  assert.ok(pages.includes("index.html"));
  for (const f of pages) assert.ok(!/tuu/i.test(read(f, pub)), `${f} links to /tuu/`);
  const rule = JSON.parse(read("vercel.json", path.join(pub, ".."))).headers.find((h) => h.headers.some((x) => x.key === "X-Robots-Tag" && x.value === "noindex, nofollow") && h.source.includes("tuu"));
  assert.ok(rule, "vercel.json sends X-Robots-Tag on /tuu/");
  const re = new RegExp(`^${rule.source}$`);
  for (const p of ["/tuu", "/tuu/", "/tuu/en/", "/tuu/app.js"]) assert.ok(re.test(p), p);
  assert.match(read("index.html"), /connect-src 'none'/);
  for (const f of files.filter((f) => f.endsWith(".js") || f.endsWith(".html"))) assert.ok(!/fetch\(|XMLHttpRequest|localStorage|sessionStorage|indexedDB|document\.cookie|sendBeacon|import\(/.test(read(f)), `${f}: network or storage`);
});

test("published/tuu is web/tuu plus the shared house styles and en/index.html (npm run build:tuu)", () => {
  assert.ok(existsSync(path.join(pub, "tuu")), "run npm run build:tuu");
  const SHARED = ["cobrand.css", "components.css", "fonts", "tokens.css"]; // copied from web/shared, checked by shared.test.mjs
  assert.deepEqual(readdirSync(path.join(pub, "tuu")).filter((f) => f !== ".DS_Store" && !SHARED.includes(f) && f !== "en"), files);
  for (const f of files) assert.equal(read(f, path.join(pub, "tuu")), read(f), f);
  assert.deepEqual(readdirSync(path.join(pub, "tuu/en")).filter((f) => f !== ".DS_Store"), ["index.html"]);
  assert.equal(read("en/index.html", path.join(pub, "tuu")), tuuEntry(read("index.html")), "en/index.html is generated from index.html");
});
