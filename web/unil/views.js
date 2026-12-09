// CalmCampus dans UNIL Campus : chaque partie de la page et chaque écran du téléphone en HTML.
// Pas de DOM, pour que test/unil.test.mjs puisse tout vérifier dans chaque langue.
// S = le texte d'une langue (strings.fr.js ou strings.en.js), state = l'état en mémoire (app.js).
import { CASES, outcome } from "./logic.js";
import fr from "./strings.fr.js";
import en from "./strings.en.js";

export const STRINGS = { fr, en };
export const LANGUAGES = ["fr", "en"];

/** La langue de ?lang=, sinon celle de la page (en/index.html), sinon le français. */
export function pickLanguage(search, pageLang) {
  const asked = new URLSearchParams(search).get("lang");
  if (LANGUAGES.includes(asked)) return asked;
  return LANGUAGES.includes(pageLang) ? pageLang : LANGUAGES[0];
}

export const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const fill = (s, vars) => s.replace(/\{(\w+)\}/g, (_, k) => vars[k]);

// ---------- Icônes (traits simples, décoratives) ----------
const P = {
  gear: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M2 12h3M19 12h3M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1"/>',
  calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4M7 14h2M11 14h2M15 14h2M7 17h2M11 17h2"/>',
  cap: '<path d="M2 9l10-5 10 5-10 5z"/><path d="M6 11v5c3 2 9 2 12 0v-5"/>',
  doc: '<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4M9 12h6M9 16h6"/>',
  fork: '<path d="M7 3v8M5 3v5a2 2 0 0 0 4 0V3M7 11v10M16 3c-2 1-3 4-3 7h3v11"/>',
  news: '<rect x="3" y="5" width="18" height="14" rx="1"/><path d="M7 9h5v4H7zM14 9h3M14 13h3M7 16h10"/>',
  star: '<path d="M12 3l2.6 5.6 6 .7-4.5 4.1 1.2 6-5.3-3-5.3 3 1.2-6L3.4 9.3l6-.7z"/>',
  card: '<rect x="2" y="6" width="20" height="13" rx="2"/><path d="M2 10h20M6 15h4"/>',
  people: '<circle cx="9" cy="8" r="3"/><path d="M3 20c0-4 3-6 6-6s6 2 6 6"/><circle cx="17" cy="9" r="2.5"/><path d="M16 14c3 0 5 2 5 5"/>',
  map: '<path d="M9 4L3 6v14l6-2 6 2 6-2V4l-6 2z"/><path d="M9 4v14M15 6v14"/>',
  bus: '<rect x="5" y="3" width="14" height="15" rx="3"/><path d="M5 11h14M8 21v-3M16 21v-3"/><circle cx="8.5" cy="14.5" r="1"/><circle cx="15.5" cy="14.5" r="1"/>',
  print: '<path d="M7 8V3h10v5"/><rect x="3" y="8" width="18" height="8" rx="2"/><path d="M7 13h10v8H7z"/>',
  heart: '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>',
  leaf: '<path d="M5 19c0-8 5-14 15-14 0 10-6 15-14 15"/><path d="M5 19l7-7"/>',
  chev: '<path d="M9 5l7 7-7 7"/>',
  back: '<path d="M15 5l-7 7 7 7"/>',
  out: '<path d="M14 4h6v6M20 4l-9 9M18 14v6H4V6h6"/>',
  close: '<path d="M6 6l12 12M18 6L6 18"/>',
};
const icon = (n, cls = "ic") => `<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${P[n]}</svg>`;

// ---------- Services de l'UNIL (vérifiés sur unil.ch le 18.11.2026, voir HANDOFF.md) ----------
// Les noms, numéros, e-mails et pages ne se traduisent pas ; en anglais, le nom français est suivi
// d'une courte explication entre parenthèses (nameEn). Chaque page existe en français et en
// anglais sous le même chemin (vérifié le 9.12.2026, HTTP 200, même service) : la version anglaise
// du site renvoie vers /unil/en/home/.
export const unilHome = (lang) => `https://www.unil.ch/unil/${lang}/home/`;
export const SERVICES = [
  { id: "sante", name: "Accueil Santé", nameEn: "Accueil Santé (nursing consultations)", contact: [{ t: "021 692 25 77", tel: "+41216922577" }, { t: "accueilsante@unil.ch", mail: "accueilsante@unil.ch" }], path: "menuinst/campus/aides-et-soutiens/sante.html" },
  { id: "psy", name: "Consultation psychothérapeutique", nameEn: "Consultation psychothérapeutique (psychotherapy consultation)", contact: [{ t: "consult.psy-unil@chuv.ch", mail: "consult.psy-unil@chuv.ch" }], path: "menuinst/campus/aides-et-soutiens/sante/sante-mentale.html" },
  { id: "social", name: "Consultations sociales (SASME)", nameEn: "Consultations sociales (SASME, social counselling)", contact: [{ t: "021 692 60 30", tel: "+41216926030" }, { t: "affaires.sociales@unil.ch", mail: "affaires.sociales@unil.ch" }], path: "menuinst/campus/aides-et-soutiens/soutien-social.html" },
  { id: "finance", name: "Aides financières de l’UNIL (SASME)", nameEn: "Aides financières de l’UNIL (SASME, financial aid)", contact: [{ t: "affaires.sociales@unil.ch", mail: "affaires.sociales@unil.ch" }], path: "menuinst/campus/aides-et-soutiens/aides-financieres-et-administratives/aides-financieres-unil.html" },
  { id: "soc", name: "Service d’orientation et carrières (SOC)", nameEn: "Service d’orientation et carrières (SOC, vocational guidance and careers)", contact: [{ t: "021 692 21 30", tel: "+41216922130" }, { t: "orientation@unil.ch", mail: "orientation@unil.ch" }], path: "menuinst/universite/organisation-universite/unites-et-services/service-orientation-et-carrieres.html" },
];
export const URGENCES_PATH = "urgences.html";
export const EMERGENCY = [
  { id: "campus", t: "021 692 20 00", tel: "+41216922000", note: true },
  { id: "ambulance", t: "144", tel: "144" },
  { id: "doctor", t: "0848 133 133", tel: "0848133133" },
];
export const QUESTION_KEYS = ["now", "week", "sleep", "note"];
const LIST_ICONS = ["calendar", "cap", "doc", "fork", "news", "star", "card", "people", "map", "print", "bus"];
const BOOKING = "https://calendar.app.google/NNy3jPpwusD2g5699";
const EMAIL = "helene@calmcampus.app";

// ---------- La page autour du téléphone ----------
const LANG_ICON = '<svg class="icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="m5 8 6 6"/><path d="m4 14 6-6 2-3"/><path d="M2 5h12"/><path d="M7 2h1"/><path d="m22 22-5-10-5 10"/><path d="M14 18h6"/></svg>';

/** Le bouton de langue dans l'en-tête : un seul bouton, pour l'autre langue. */
export function renderLang(lang) {
  const other = LANGUAGES.find((l) => l !== lang);
  return `<button type="button" class="lang" id="lang-toggle" lang="${other}" aria-label="${esc(STRINGS[other].lang.name)}">${LANG_ICON}${other.toUpperCase()}</button>`;
}

export const renderBanner = (S) => `<p class="demo-banner mock-label" role="note"><strong>${esc(S.page.banner.strong)}</strong> ${esc(S.page.banner.text)}</p>`;

export const renderIntro = (S) => `
      <p class="eyebrow">${esc(S.page.eyebrow)}</p>
      <h1>${esc(S.page.title)}</h1>
      <p class="lead">${esc(S.page.lead)}</p>
      <ul class="points">
        ${S.page.points.map((p) => `<li><strong>${esc(p.strong)}</strong> ${esc(p.text)}</li>`).join("\n        ")}
      </ul>`;

export function renderSim(S, caseId) {
  const s = S.page.sim;
  return `
      <h2 id="sim-h">${esc(s.title)}</h2>
      <p class="hint">${esc(s.hint)}</p>
      <fieldset class="cases">
        <legend class="sr">${esc(s.legend)}</legend>
        ${Object.keys(CASES).map((id) => `<label class="case"><input type="radio" name="case" value="${id}"${id === caseId ? " checked" : ""}><span><b>${id}</b> ${esc(S.cases[id].title)}</span></label>`).join("\n        ")}
      </fieldset>
      <div class="logic" aria-live="polite">
        <p class="logic-title">${esc(s.logicTitle)} <span id="case-letter">${caseId}</span></p>
        <p id="case-logic">${esc(S.cases[caseId].logic)}</p>
      </div>
      <div class="sim-actions">
        <button type="button" class="btn-ghost" id="jump-result">${esc(s.jump)}</button>
        <button type="button" class="btn-ghost" id="reset">${esc(s.reset)}</button>
      </div>
      <p class="hint small">${esc(s.simulated)}</p>
      <ul class="notes small">
        ${s.notes.map((n) => `<li>${esc(n)}</li>`).join("\n        ")}
      </ul>`;
}

export function renderOffer(S) {
  const o = S.page.offer;
  return `
      <h2 id="offer-h">${esc(o.title)}</h2>
      <p>${esc(o.conditions)}</p>
      <p>${esc(o.free)}</p>
      <h2 id="privacy-h">${esc(o.privacyTitle)}</h2>
      <p>${esc(o.privacy)}</p>
      <p>${esc(o.noTracking)}</p>
      <h2 id="contact-h">${esc(o.contactTitle)}</h2>
      <p><a href="mailto:${EMAIL}">${EMAIL}</a></p>
      <p><a class="btn-ghost" href="${BOOKING}" target="_blank" rel="noopener">${esc(o.booking)}</a></p>`;
}

export const renderFooter = (S) => `
    <p>${esc(S.page.footer)}</p>
    <p class="small">${esc(S.page.disclaimer)}</p>`;

// ---------- Le téléphone : l'app hôte ----------
function appBar(S, title, { back = false } = {}) {
  return `<div class="appbar">
    ${back ? `<button type="button" class="appbar-btn" data-act="home">${icon("back")}<span>${esc(S.host.home)}</span></button>` : `<span class="appbar-ic">${icon("gear")}</span>`}
    <h2 class="appbar-title" tabindex="-1">${title}</h2>
    <span class="appbar-spacer"></span>
  </div>`;
}

export function renderHome(S, state) {
  const showCard = !state.cardDismissed && !state.done;
  return `
    ${appBar(S, 'UNIL <span class="sc">Campus</span>')}
    <div class="app-body">
      ${showCard ? `
      <div class="cc-card" role="group" aria-labelledby="cc-card-h">
        <span class="cc-card-ic">${icon("leaf")}</span>
        <div class="cc-card-text">
          <h3 id="cc-card-h">${esc(S.card.title)}</h3>
          <p>${esc(S.card.text)}</p>
          <div class="cc-card-actions">
            <button type="button" class="btn sm" data-act="open">${esc(S.card.start)}</button>
            <button type="button" class="btn-link" data-act="later">${esc(S.card.later)}</button>
          </div>
        </div>
      </div>` : ""}
      <p class="phone-live sr" aria-live="polite">${esc(state.announce)}</p>
      <ul class="app-list" aria-label="${esc(S.host.listLabel)}">
        ${S.host.list.map((l, i) => `<li class="app-row is-static">${icon(LIST_ICONS[i], "ic row-ic")}<span>${esc(l)}</span></li>`).join("")}
        <li><button type="button" class="app-row" data-act="health">${icon("heart", "ic row-ic")}<span>${esc(S.host.health)}</span>${icon("chev", "ic row-chev")}</button></li>
      </ul>
      <p class="app-foot">${esc(S.host.foot)}</p>
    </div>`;
}

const contactLinks = (s) => s.contact.map((c) => (c.tel ? `<a href="tel:${c.tel}">${esc(c.t)}</a>` : `<a href="mailto:${c.mail}">${esc(c.t)}</a>`)).join(" · ");
/** Lien vers unil.ch dans la langue de la page, avec la langue de la page liée affichée et lue. */
const pageLink = (S, lang, path, text = S.link.page) =>
  `<a class="ext" href="${unilHome(lang)}${path}" target="_blank" rel="noopener noreferrer" hreflang="${lang}">${esc(text)}<span class="lang-tag" aria-hidden="true">${esc(S.link.badge)}</span>${icon("out", "ic ext-ic")}<span class="sr"> ${esc(S.link.sr)}</span></a>`;
const serviceCard = (S, lang, s) => `<li class="svc"><h4 class="svc-h">${esc(lang === "en" ? s.nameEn ?? s.name : s.name)}</h4><p>${esc(S.services[s.id])}</p><p class="svc-c">${contactLinks(s)}</p><p>${pageLink(S, lang, s.path)}</p></li>`;

function switchRow(state, key, label, desc) {
  const on = !!state.data[key];
  return `<div class="sw-row">
    <div><p class="sw-l" id="sw-${key}-l">${esc(label)}</p>${desc ? `<p class="sw-d" id="sw-${key}-d">${esc(desc)}</p>` : ""}</div>
    <button type="button" class="sw" role="switch" aria-checked="${on}" aria-labelledby="sw-${key}-l"${desc ? ` aria-describedby="sw-${key}-d"` : ""} data-act="toggle" data-key="${key}"><span></span></button>
  </div>`;
}

export function renderHealth(S, state, lang) {
  const g = S.guide;
  return `
    ${appBar(S, esc(S.host.health), { back: true })}
    <div class="app-body pad">
      <p class="small-cap">${esc(g.kicker)}</p>
      <p>${esc(g.intro)}</p>
      ${state.done
        ? `<p class="done-note">${esc(g.done)}</p>`
        : `<button type="button" class="btn cc-wide" data-act="open">${esc(g.open)}</button>`}
      <p class="phone-live sr" aria-live="polite">${esc(state.announce)}</p>

      <h3 class="sec-h">${esc(g.services)}</h3>
      <ul class="svc-list">${SERVICES.map((s) => serviceCard(S, lang, s)).join("")}</ul>

      <h3 class="sec-h">${esc(g.emergency)}</h3>
      <ul class="emg">${EMERGENCY.map((e) => `<li><span>${esc(S.emergency[e.id])}${e.note ? `<small>${esc(S.emergency[`${e.id}Note`])}</small>` : ""}</span><a href="tel:${e.tel}">${esc(e.t)}</a></li>`).join("")}</ul>
      <p>${pageLink(S, lang, URGENCES_PATH, g.emergencyLink)}</p>

      <h3 class="sec-h">${esc(g.data)}</h3>
      <p class="sw-intro">${esc(g.dataIntro)}</p>
      ${switchRow(state, "sleep", g.sleepLabel, g.sleepDesc)}

      <details class="how">
        <summary>${esc(g.how)}</summary>
        <ul>
          ${g.howItems.map((i) => `<li>${esc(i)}</li>`).join("\n          ")}
        </ul>
      </details>
      <p class="cc-disc">${esc(S.page.disclaimer)}</p>
    </div>`;
}

// ---------- Le téléphone : la feuille du point de la semaine ----------
function sleepNote(S, state) {
  const ctx = S.cases[state.caseId].sleepContext;
  if (!state.data.sleep || !ctx) return "";
  return `<p class="ctx"><span class="tag">${esc(S.sheet.example)}</span> ${esc(fill(S.sheet.sleepNote, { context: ctx }))}</p>`;
}

export function renderQuestion(S, state, i) {
  const key = QUESTION_KEYS[i];
  const q = S.questions[key];
  const free = key === "note";
  const val = state.answers[key];
  let body;
  if (free) {
    body = `<label class="q" for="q-note">${esc(q.q)}</label>
      <p class="q-sub" id="q-note-d">${esc(q.hint)}</p>
      <textarea id="q-note" rows="4" aria-describedby="q-note-d">${esc(val || "")}</textarea>`;
  } else {
    body = `<fieldset class="scale-f">
      <legend class="q">${esc(q.q)}</legend>
      <div class="scale">${[1, 2, 3, 4, 5].map((n) => `
        <label class="scale-o"><input type="radio" name="q-${key}" value="${n}"${val === n ? " checked" : ""}>
        <span aria-hidden="true">${n}</span><span class="sr">${esc(fill(S.sheet.scaleSr, { n }))}${n === 1 ? `, ${esc(q.lo.toLowerCase())}` : n === 5 ? `, ${esc(q.hi.toLowerCase())}` : ""}</span></label>`).join("")}
      </div>
      <div class="scale-ends" aria-hidden="true"><span>${esc(q.lo)}</span><span>${esc(q.hi)}</span></div>
    </fieldset>
    ${key === "sleep" ? sleepNote(S, state) : ""}`;
  }
  const last = i === QUESTION_KEYS.length - 1;
  const answered = free ? true : Number.isInteger(val);
  return `<div class="sheet-head">
      <p class="step" id="sheet-step">${esc(free ? S.sheet.noteStep : fill(S.sheet.step, { n: i + 1 }))}</p>
      <button type="button" class="x" data-act="close" aria-label="${esc(S.sheet.close)}">${icon("close")}</button>
    </div>
    <div class="progress" data-step="${i + 1}" aria-hidden="true"><span></span></div>
    ${body}
    <div class="sheet-actions">
      ${i > 0 ? `<button type="button" class="btn-link" data-act="prev">${esc(S.sheet.back)}</button>` : "<span></span>"}
      <button type="button" class="btn sm" data-act="${last ? "finish" : "next"}">${esc(last ? S.sheet.finish : answered ? S.sheet.next : S.sheet.skip)}</button>
    </div>`;
}

export function renderThanks(S, state) {
  const t = S.thanks;
  const res = outcome(state.answers, CASES[state.caseId].previous);
  const extra = {
    calm: `<p>${esc(t.calm)}</p>`,
    gentle: `<p class="msg">${esc(t.gentle)}</p>
      <p>${esc(t.gentleText)}</p>
      <p><button type="button" class="btn-link inline" data-act="health">${esc(t.gentleLink)}</button></p>`,
    support: `<p class="msg">${esc(t.support)}</p>
      <p>${esc(t.supportText)}</p>
      <p><button type="button" class="btn-link inline" data-act="health">${esc(t.supportLink)}</button></p>
      <p class="small-txt">${fill(esc(t.urgent), { n144: '<a href="tel:144">144</a>', campus: '<a href="tel:+41216922000">021 692 20 00</a>' })}</p>`,
  }[res];
  const noData = !state.data.sleep
    ? `<p class="ctx">${esc(t.noData)}</p>`
    : (res !== "calm" ? sleepNote(S, state) : "");
  return `<div class="sheet-head">
      <p class="step">${esc(t.step)}</p>
      <button type="button" class="x" data-act="close" aria-label="${esc(t.close)}">${icon("close")}</button>
    </div>
    <div class="thanks" data-outcome="${res}">
      <h2 class="thanks-h" tabindex="-1">${esc(t.title)}</h2>
      <p>${esc(t.stays)}</p>
      ${extra}
      ${noData}
      <button type="button" class="btn cc-wide" data-act="close">${esc(t.close)}</button>
      <p class="cc-disc">${esc(S.page.disclaimer)}</p>
    </div>`;
}

/** La feuille entière (étape 0 à 3 : questions, 4 : merci). */
export const renderSheet = (S, state) =>
  `<div class="sheet" role="dialog" aria-modal="true" aria-label="${esc(S.sheet.label)}">${state.sheet.step < 4 ? renderQuestion(S, state, state.sheet.step) : renderThanks(S, state)}</div>`;
