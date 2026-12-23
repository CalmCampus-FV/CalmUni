// End to end for the UNIL showcase (published/unil/): every simulated case at 320, 390, 768 and
// 1280 px, in French and English, in WebKit and Chromium. Fails on any axe WCAG 2.1 A/AA finding,
// horizontal overflow, a broken keyboard path, a console error, a Content-Security-Policy
// violation, stored data, a broken language switch, or a request to another origin.
//
//   npm i --no-save playwright axe-core && npx playwright install webkit chromium
//   npm run build:unil && npm run e2e:unil      (serves published/ with the vercel.json headers)
//   E2E_URL=https://uni.calmcampus.app/unil/ node test/unil-e2e.mjs
//   SHOTS=<dir> also saves a screenshot of each case's final screen.
import { chromium as chromiumType, webkit } from "playwright";
import { createCoverageCollector } from "./coverage.mjs";
import { readFileSync, mkdirSync } from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import { serveWithHeaders, cspGuard } from "./headers.mjs";

// E2E_COVERAGE=<file>: Chromium's JavaScript coverage of the page, as LCOV (coverage.mjs). Every
// /unil/<name>.js is web/unil/<name>.js, copied 1:1 by npm run build:unil.
const coverage = createCoverageCollector((p) => {
  const m = /^\/unil\/([a-z0-9.-]+\.js)$/.exec(p);
  return m ? `web/unil/${m[1]}` : null;
});
const chromium = coverage.wrapChromium(chromiumType);

const axeSrc = readFileSync(createRequire(import.meta.url).resolve("axe-core/axe.min.js"), "utf8");
const shots = process.env.SHOTS;
if (shots) mkdirSync(shots, { recursive: true });

let server, base = process.env.E2E_URL;
if (!base) {
  // published/, with the security headers of vercel.json (the live Content-Security-Policy).
  server = await serveWithHeaders();
  base = `http://127.0.0.1:${server.address().port}/unil/`;
}
const origin = new URL(base).origin;

const fails = [];
const fail = (where, msg) => { fails.push(`${where}: ${msg}`); console.log(`  FAIL ${where}: ${msg}`); };

async function axe(page, where) {
  if (!(await page.evaluate(() => !!window.axe))) await page.evaluate(axeSrc);
  const r = await page.evaluate(() => window.axe.run(document, { runOnly: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"] }));
  for (const v of r.violations)
    fail(where, `axe ${v.id}: ${v.nodes.map((n) => n.target.join(" ")).slice(0, 3).join(" | ")}`);
}
async function noOverflow(page, where) {
  const o = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  if (o > 0) fail(where, `horizontal overflow ${o}px`);
}

// Per language: where it opens and the texts the test expects.
const LANGS = {
  fr: {
    url: "", html: "fr-CH", locale: "fr-CH", stays: "Vos réponses restent sur votre téléphone.", later: "Plus tard", note: "Rien de spécial",
    title: "Démo non officielle : maquette de CalmCampus dans UNIL Campus",
    expect: {
      A: { has: "À la semaine prochaine.", not: ["Une semaine difficile", "Ces dernières semaines"] },
      B: { has: "Une semaine difficile, ça arrive.", not: ["Ces dernières semaines", "Accueil Santé"] },
      C: { has: "Ces dernières semaines semblent plus lourdes", also: ["Voir le guide Santé et bien-être", "144", "021 692 20 00"], not: ["Accueil Santé", "Consultation psychothérapeutique", "attendre que ça aille plus mal"] },
      D: { has: "vos trois réponses suffisent", not: ["Selon votre téléphone"] },
    },
  },
  en: {
    url: "en/", html: "en", locale: "en-GB", stays: "Your answers stay on your phone.", later: "Later", note: "Nothing special",
    title: "Unofficial demo: a mockup of CalmCampus in UNIL Campus",
    expect: {
      A: { has: "See you next week.", not: ["A difficult week", "These last few weeks"] },
      B: { has: "Difficult weeks happen.", not: ["These last few weeks", "Accueil Santé"] },
      C: { has: "These last few weeks seem heavier than usual.", also: ["See the Health and wellbeing guide", "144", "021 692 20 00"], not: ["Accueil Santé", "Consultation psychothérapeutique"] },
      D: { has: "your three answers are enough", not: ["According to your phone"] },
    },
  },
};

const runs = [chromium, webkit].flatMap((engine) => [320, 390, 768, 1280].map((width) => ({
  engine, name: `${engine === chromium ? "chromium" : "webkit"}-${width}`, viewport: { width, height: width < 768 ? 844 : 900 }, mobile: width < 768,
})));

for (const run of runs) for (const [lang, L] of Object.entries(LANGS)) {
  console.log(run.name, lang);
  const EXPECT = L.expect;
  const browser = await run.engine.launch();
  const ctx = await browser.newContext({ viewport: run.viewport, isMobile: run.mobile && run.engine === chromium, hasTouch: run.mobile, reducedMotion: "reduce", locale: L.locale });
  const cspCheck = await cspGuard(ctx, (m) => fail(run.name, m));
  const page = await ctx.newPage();
  page.on("request", (r) => { if (!r.url().startsWith(origin) && !r.url().startsWith("data:")) fail(run.name, `request to ${r.url()}`); });
  page.on("pageerror", (e) => fail(run.name, `page error ${e.message}`));
  page.on("console", (m) => { if (m.type() === "error") fail(run.name, `console: ${m.text()}`); });
  const at = (id) => `${base}${L.url}?cas=${id}`;

  for (const id of ["A", "B", "C", "D"]) {
    const where = `${run.name} ${lang} ${id}`;
    await page.goto(at(id));
    await page.waitForSelector(".cc-card");
    await axe(page, `${where} home`); await noOverflow(page, `${where} home`);
    if ((await page.locator("html").getAttribute("lang")) !== L.html) fail(where, "html lang");
    if ((await page.title()) !== L.title) fail(where, "title");

    // Keyboard: open the card, answer with the pre-filled values, finish.
    await page.locator('[data-act="open"]').first().focus();
    await page.keyboard.press("Enter");
    await page.waitForSelector(".sheet");
    await axe(page, `${where} question`); await noOverflow(page, `${where} question`);
    const focusedIsRadio = await page.evaluate(() => document.activeElement?.type === "radio");
    if (!focusedIsRadio) fail(where, "focus not on the scale when the sheet opens");
    for (let i = 0; i < 3; i++) await page.locator('.sheet [data-act="next"]').click();
    await axe(page, `${where} note`);
    await page.locator("#q-note").fill(L.note);
    await page.locator('.sheet [data-act="finish"]').click();
    await page.waitForSelector(".thanks");
    const t = await page.locator(".thanks").innerText();
    if (!t.includes(L.stays)) fail(where, "thank-you line");
    if (!t.includes(EXPECT[id].has)) fail(where, `missing "${EXPECT[id].has}"`);
    for (const n of EXPECT[id].not ?? []) if (t.includes(n)) fail(where, `unexpected "${n}"`);
    for (const a of EXPECT[id].also ?? []) if (!t.includes(a)) fail(where, `missing "${a}"`);
    await axe(page, `${where} thanks`);
    await noOverflow(page, `${where} thanks`);
    if (shots && run.name === "webkit-390") await page.locator(".phone").screenshot({ path: path.join(shots, `${lang}-cas-${id}-final.png`) });

    // Escape closes the sheet; the card is gone for the week.
    await page.keyboard.press("Escape");
    if (await page.locator(".sheet").count()) fail(where, "Escape did not close the sheet");
    if (await page.locator(".cc-card").count()) fail(where, "card still shown after the check-in");

    {
      await page.locator('button[data-act="health"]').click();
      await page.waitForSelector(".svc-list");
      await axe(page, `${where} health`);
      await noOverflow(page, `${where} health`);
      // The five service names: French name alone in French, with a short English gloss in English.
      const names = await page.locator(".svc-h").allInnerTexts();
      if (names.length !== 5) fail(where, `${names.length} service names`);
      if (names.some((n) => (lang === "en") !== /\((?:[^)]*, )?[a-z][a-z ]+\)$/.test(n))) fail(where, `service names ${JSON.stringify(names)}`);
      const sw = page.locator('.sw[data-key="sleep"]');
      const want = id === "D" ? "false" : "true";
      if ((await sw.getAttribute("aria-checked")) !== want) fail(where, `sleep switch should be ${want}`);
      if (await page.locator('.sw[data-key="steps"], .sw[data-key="screen"]').count()) fail(where, "steps or screen-time switch still shown");
      await sw.focus(); await page.keyboard.press("Space");
      if ((await sw.getAttribute("aria-checked")) === want) fail(where, "switch did not toggle with Space");
      for (const a of await page.locator(".phone-screen a.ext").all()) {
        if ((await a.getAttribute("target")) !== "_blank" || (await a.getAttribute("hreflang")) !== lang) fail(where, "external link attributes");
        if (!(await a.getAttribute("href")).startsWith(`https://www.unil.ch/unil/${lang}/`)) fail(where, `link not on unil.ch/${lang}`);
      }
      await page.locator(".how summary").click();
      await axe(page, `${where} how`);
    }
  }

  // "Plus tard" hides the card and moves focus to the section entry.
  await page.goto(at("A"));
  await page.locator('[data-act="later"]').click();
  if (await page.locator(".cc-card").count()) fail(run.name, "Plus tard did not hide the card");
  const f = await page.evaluate(() => document.activeElement?.dataset?.act);
  if (f !== "health") fail(run.name, `focus after Plus tard is ${f}`);
  // The language button, by keyboard: same case, same answers, same screen and sheet; html lang,
  // title, meta and every text change; focus stays on the button; nothing is stored.
  const other = lang === "fr" ? LANGS.en : LANGS.fr;
  await page.goto(at("C"));
  await page.locator('[data-act="open"]').click();
  await page.locator('.sheet input[value="5"]').check();
  await page.locator('.sheet [data-act="next"]').click();
  await page.locator("#lang-toggle").focus();
  await page.keyboard.press("Enter");
  const after = await page.evaluate(() => ({ lang: document.documentElement.lang, title: document.title, focus: document.activeElement?.id,
    step: document.querySelector("#sheet-step")?.textContent, checkedCase: document.querySelector('input[name="case"]:checked')?.value,
    og: document.querySelector('meta[property="og:title"]').content, url: location.search, skip: document.querySelector(".skip").textContent }));
  if (after.lang !== other.html || after.title !== other.title || after.og !== other.title) fail(run.name, `switch: ${JSON.stringify(after)}`);
  if (after.focus !== "lang-toggle") fail(run.name, "focus after the language switch");
  if (after.checkedCase !== "C" || !after.step) fail(run.name, "switch lost the case or the sheet");
  await page.locator('.sheet [data-act="prev"]').click();
  if (!(await page.locator('.sheet input[value="5"]').isChecked())) fail(run.name, "switch lost an answer");
  await axe(page, `${run.name} ${lang} after switch`); await noOverflow(page, `${run.name} ${lang} after switch`);
  await page.keyboard.press("Escape");
  await page.locator("#lang-toggle").focus();
  await page.keyboard.press("Space");
  if ((await page.locator("html").getAttribute("lang")) !== L.html) fail(run.name, "switching back with Space");
  const store = await page.evaluate(async () => ({ ls: localStorage.length, ss: sessionStorage.length, ck: document.cookie, idb: indexedDB.databases ? (await indexedDB.databases()).length : 0 }));
  if (store.ls || store.ss || store.ck || store.idb || (await ctx.cookies()).length) fail(run.name, `stored data ${JSON.stringify(store)}`);

  // Keyboard: every focusable element on the page shows a visible outline.
  await page.goto(at("A"));
  for (let i = 0; i < 30; i++) {
    await page.keyboard.press("Tab");
    const ok = await page.evaluate(() => {
      const el = document.activeElement; if (!el || el === document.body) return true;
      let s = getComputedStyle(el);
      if (el.matches("input[type=radio]")) s = getComputedStyle(el.nextElementSibling);
      return s.outlineStyle !== "none" && Number.parseFloat(s.outlineWidth) >= 2;
    });
    if (!ok) { fail(run.name, `no visible focus on tab stop ${i + 1}: ${await page.evaluate(() => document.activeElement.outerHTML.slice(0, 80))}`); break; }
  }
  await cspCheck();
  await browser.close();
}

server?.close();
console.log(fails.length ? `\n${fails.length} failure(s)` : "\nall checks passed");
const written = coverage.writeLcov();
if (written) console.log(`coverage: ${written.target} (${written.files.map((f) => `${f.rel} ${f.covered}/${f.lines}`).join(", ")})`);
process.exit(fails.length ? 1 : 0);
