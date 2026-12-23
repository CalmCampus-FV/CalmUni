// End to end for the TUU concept page (published/tuu/): all six screens and every question,
// in every language, at 320, 390, 768 and 1280 px, in Chromium and WebKit. Fails on a console
// error, a Content-Security-Policy violation, a request to another origin, sideways scrolling,
// stored data, an axe WCAG 2.1 A/AA finding, a tab stop without a visible outline, or a wrong
// help link.
//
//   npm i --no-save playwright axe-core && npx playwright install webkit chromium
//   npm run build:tuu && npm run e2e:tuu      (serves published/ with the vercel.json headers)
//   E2E_URL=https://uni.calmcampus.app/tuu/ npm run e2e:tuu
import { chromium as chromiumType, webkit } from "playwright";
import { createCoverageCollector } from "./coverage.mjs";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { serveWithHeaders, cspGuard } from "./headers.mjs";

// E2E_COVERAGE=<file>: Chromium's JavaScript coverage of the page, as LCOV (coverage.mjs). Every
// /tuu/<name>.js is web/tuu/<name>.js, copied 1:1 by npm run build:tuu.
const coverage = createCoverageCollector((p) => {
  const m = /^\/tuu\/([a-z0-9.-]+\.js)$/.exec(p);
  return m ? `web/tuu/${m[1]}` : null;
});
const chromium = coverage.wrapChromium(chromiumType);

const axeSrc = readFileSync(createRequire(import.meta.url).resolve("axe-core/axe.min.js"), "utf8");

let server, base = process.env.E2E_URL;
if (!base) {
  // published/, with the security headers of vercel.json (the live Content-Security-Policy).
  server = await serveWithHeaders();
  base = `http://127.0.0.1:${server.address().port}/tuu/`;
}
const origin = new URL(base).origin;

// Per language: how to open it and the texts the test clicks on or expects.
const LANGS = {
  nl: {
    url: "", html: "nl", start: "Begin de check-in", step: (n) => `Vraag ${n} van 4`, week: "Bekijk uw week", help: "Bekijk hulp bij de TUU",
    privacy: "Lees over privacy", privacyDone: "In dit voorbeeld", banner: "De TUU heeft niets afgesproken of goedgekeurd.",
    more: "Meer informatie", noLink: "Link nog niet ingevuld", unlinked: ["Mentoraat", "Studentenpastor"],
    lead: { none: "geen vragen beantwoord", light: "goed te doen was", heavy: "veel van u vroeg", mixed: "twee kanten" },
    title: "CalmCampus: concept voor een gesprek",
  },
  en: {
    url: "en/", html: "en", start: "Start the check-in", step: (n) => `Question ${n} of 4`, week: "See your week", help: "See support at the TUU",
    privacy: "Read about privacy", privacyDone: "In this example", banner: "The TUU has not agreed to or approved anything.",
    more: "More information", noLink: "Link not added yet", unlinked: ["Mentoring (Mentoraat)", "Student chaplain (Studentenpastor)"],
    lead: { none: "did not answer any questions", light: "manageable week", heavy: "asked a lot of you", mixed: "two sides" },
    title: "CalmCampus: concept for a conversation",
  },
};
const LINKS = ["https://tuu.nl/contact/", "https://tuu.nl/over-ons/bestuur-en-organisatie/", "https://www.113.nl/"];
const SCENARIOS = [
  { name: "alles ja", answers: ["yes", "yes", "yes", "yes"], off: 0, lead: "light" },
  { name: "alles nee", answers: ["no", "no", "no", "no"], off: 0, lead: "heavy" },
  { name: "gemengd, twee bronnen uit", answers: ["yes", "no", "skip", "yes"], off: 2, lead: "mixed" },
  { name: "alles overgeslagen, alles uit", answers: ["skip", "skip", "skip", "skip"], off: 3, lead: "none" },
  { name: "antwoorden, alles uit", answers: ["no", "yes", "no", "skip"], off: 3, lead: "mixed" },
];

const fails = [];
let checks = 0;
const fail = (where, msg) => { fails.push(`${where}: ${msg}`); console.log(`  FAIL ${where}: ${msg}`); };

async function audit(page, where, L) {
  checks++;
  await page.waitForTimeout(60);
  if (!(await page.evaluate(() => !!window.axe))) await page.evaluate(axeSrc);
  const r = await page.evaluate(async () => {
    const res = await window.axe.run(document, { runOnly: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"] });
    const de = document.documentElement;
    return { v: res.violations.map((v) => `${v.id} (${v.nodes.map((n) => n.target.join(" ")).slice(0, 2).join(" | ")})`), over: de.scrollWidth - de.clientWidth, text: document.body.innerText };
  });
  for (const v of r.v) fail(where, `axe ${v}`);
  if (r.over > 0) fail(where, `sideways scroll ${r.over}px`);
  if (!r.text.includes(L.banner)) fail(where, "banner missing");
}

for (const [bname, engine] of [["chromium", chromium], ["webkit", webkit]]) {
  const browser = await engine.launch();
  for (const width of [320, 390, 768, 1280]) for (const [lang, L] of Object.entries(LANGS)) for (const sc of SCENARIOS) {
    const where = `${bname} ${width} ${lang} ${sc.name}`;
    const ctx = await browser.newContext({ viewport: { width, height: width < 768 ? 844 : 900 }, reducedMotion: "reduce" });
    const cspCheck = await cspGuard(ctx, (m) => fail(where, m));
    const page = await ctx.newPage();
    page.on("console", (m) => { if (m.type() === "error") fail(where, `console: ${m.text()}`); });
    page.on("pageerror", (e) => fail(where, `page error ${e.message}`));
    page.on("request", (r) => { if (!r.url().startsWith(origin) && !r.url().startsWith("data:")) fail(where, `request to ${r.url()}`); });
    await page.goto(base + L.url);
    if ((await page.locator("html").getAttribute("lang")) !== L.html) fail(where, "html lang");
    if ((await page.title()) !== L.title) fail(where, "title");
    await audit(page, `${where} welkom`, L);
    await page.click(`text=${L.start}`);
    for (let i = 0; i < 4; i++) {
      await page.waitForSelector(`text=${L.step(i + 1)}`);
      if (i === 0) await audit(page, `${where} checkin`, L);
      const a = sc.answers[i];
      if (a === "skip") await page.click('[data-act="skip"]');
      else { await page.click(`label.opt:has(input[value="${a}"])`); if (i === 1) await audit(page, `${where} checkin answered`, L); await page.click('[data-act="next"]'); }
    }
    await page.waitForSelector(".sw");
    await audit(page, `${where} telefoon`, L);
    for (let i = 0; i < sc.off; i++) await page.locator(".sw").nth(i).click();
    if ((await page.locator('.sw[aria-checked="false"]').count()) !== sc.off) fail(where, "switches");
    if (sc.off) await audit(page, `${where} telefoon uit`, L);
    await page.click(`text=${L.week}`);
    await page.waitForSelector(".lead-line");
    if (!(await page.locator(".lead-line").innerText()).includes(L.lead[sc.lead])) fail(where, `week opening line, expected "${L.lead[sc.lead]}"`);
    if (sc.off === 3 && (await page.locator("#app .plain").count()) > (sc.lead === "none" ? 0 : 1)) fail(where, "phone data shown while every source is off");
    await audit(page, `${where} week`, L);
    await page.click(`text=${L.help}`);
    await page.waitForSelector(".svc-list");
    const links = await page.$$eval(".svc-list a", (as) => as.map((a) => [a.getAttribute("href"), a.target, a.rel, a.textContent]));
    if (JSON.stringify(links.map((l) => l[0])) !== JSON.stringify(LINKS)) fail(where, `help links ${links.map((l) => l[0])}`);
    if (!links.every(([, t, rel, txt]) => t === "_blank" && rel === "noopener noreferrer" && txt.startsWith(L.more))) fail(where, "help link attributes");
    const unlinked = await page.$$eval(".svc", (ls, nl) => ls.filter((l) => l.innerText.includes(nl)).map((l) => l.querySelector("h3").textContent), L.noLink);
    if (unlinked.length !== 2 || !unlinked.every((n, i) => n.includes(L.unlinked[i]))) fail(where, `unlinked ${unlinked}`);
    await audit(page, `${where} hulp`, L);
    await page.click(".appbar-btn");
    await page.click(`text=${L.privacy}`);
    await page.waitForSelector(`text=${L.privacyDone}`);
    await audit(page, `${where} privacy`, L);
    for (const link of await page.locator("#nav ol a").all()) { await link.click(); await page.waitForTimeout(20); }
    const store = await page.evaluate(async () => ({ ls: localStorage.length, ss: sessionStorage.length, ck: document.cookie, idb: indexedDB.databases ? (await indexedDB.databases()).length : 0 }));
    if (store.ls || store.ss || store.ck || store.idb || (await ctx.cookies()).length) fail(where, `stored data ${JSON.stringify(store)}`);
    if (sc === SCENARIOS[2]) {
      // The language button, by keyboard: same screen, answers and switches; html lang, title, meta change;
      // focus stays on the button. Also ?lang=en on /tuu/ opens English.
      const other = lang === "nl" ? LANGS.en : LANGS.nl;
      await page.goto(base + L.url + "#checkin");
      await page.click('label.opt:has(input[value="no"])');
      await page.click("#nav ol li:nth-child(3) a");
      await page.locator(".sw").nth(1).click();
      await page.click("#nav ol li:nth-child(2) a");
      await page.locator("#lang-toggle").focus();
      await page.keyboard.press("Enter");
      const after = await page.evaluate(() => ({ lang: document.documentElement.lang, title: document.title, focus: document.activeElement?.id, hash: location.hash,
        og: document.querySelector('meta[property="og:title"]').content, checked: document.querySelector('input[name="answer"]:checked')?.value, step: document.querySelector(".step")?.textContent }));
      if (after.lang !== other.html || after.title !== other.title || after.og !== other.title || after.focus !== "lang-toggle" || after.hash !== "#checkin" || after.checked !== "no" || after.step !== other.step(1))
        fail(where, `language switch: ${JSON.stringify(after)}`);
      await audit(page, `${where} after switch`, other);
      await page.click("#nav ol li:nth-child(3) a");
      if ((await page.locator('.sw[aria-checked="false"]').count()) !== 1) fail(where, "language switch lost the phone-data switches");
      await page.locator("#lang-toggle").focus();
      await page.keyboard.press("Space");
      if ((await page.locator("html").getAttribute("lang")) !== L.html) fail(where, "switching back with Space");
      if (lang === "nl") {
        await page.goto(base + "?lang=en");
        if ((await page.locator("html").getAttribute("lang")) !== "en" || !(await page.locator("body").innerText()).includes(LANGS.en.banner)) fail(where, "?lang=en");
      }
    }
    if (sc === SCENARIOS[0]) {
      // Keyboard: every tab stop shows a visible outline.
      await page.goto(base + L.url + "#welkom");
      for (let i = 0; i < 25; i++) {
        await page.keyboard.press("Tab");
        const ok = await page.evaluate(() => {
          const el = document.activeElement; if (!el || el === document.body) return true;
          const s = getComputedStyle(el.matches("input[type=radio]") ? el.nextElementSibling : el);
          return s.outlineStyle !== "none" && Number.parseFloat(s.outlineWidth) >= 2;
        });
        if (!ok) { fail(where, `no visible focus on tab stop ${i + 1}: ${await page.evaluate(() => document.activeElement.outerHTML.slice(0, 80))}`); break; }
      }
    }
    await cspCheck();
    await ctx.close();
  }
  await browser.close();
}

server?.close();
console.log(`\n${checks} screen checks`);
console.log(fails.length ? `${fails.length} failure(s)` : "all checks passed");
const written = coverage.writeLcov();
if (written) console.log(`coverage: ${written.target} (${written.files.map((f) => `${f.rel} ${f.covered}/${f.lines}`).join(", ")})`);
process.exit(fails.length ? 1 : 0);
