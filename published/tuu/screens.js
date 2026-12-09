// TUU-concept: elk scherm als HTML-tekst. Geen DOM, zodat test/tuu.test.mjs elk scherm kan controleren.
import { weekSummary } from "./logic.js";

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const fill = (s, vars) => s.replace(/\{(\w+)\}/g, (_, k) => vars[k]);
const p = (s, cls) => `<p${cls ? ` class="${cls}"` : ""}>${esc(s)}</p>`;
const list = (items) => `<ul class="plain">${items.map((s) => `<li>${esc(s)}</li>`).join("")}</ul>`;
const go = (id, label, cls = "btn wide") => `<a class="${cls}" href="#${id}">${esc(label)}</a>`;

/** Schermen in volgorde: id in de adresbalk (#id) en sleutel in copy. */
export const SCREENS = [["welkom", "welcome"], ["checkin", "checkin"], ["telefoon", "phone"], ["week", "week"], ["hulp", "help"], ["privacy", "privacy"]];

export const initialState = ({ phoneData }) => ({
  step: 0,
  answers: {},
  sources: Object.fromEntries(phoneData.map((s) => [s.id, s.on])),
});

const BODY = {
  welkom: ({ copy }) => `
    ${copy.welcome.lines.map((l) => p(l, "line")).join("")}
    ${go("checkin", copy.welcome.start)}
    <p>${go("privacy", copy.welcome.privacy, "btn-link")}</p>
    ${p(copy.disclaimer, "disclaimer")}`,

  checkin: ({ copy, questions }, state) => {
    const c = copy.checkin, n = state.step, q = questions[n], val = state.answers[q.id];
    const option = (value, label, sr) => `<label class="opt"><input type="radio" name="answer" value="${value}"${val === value ? " checked" : ""}><span${sr ? ' aria-hidden="true"' : ""}>${esc(label)}</span>${sr ? `<span class="sr">${esc(sr)}</span>` : ""}</label>`;
    const scaleLabel = (i) => fill(c.scale, { n: i }) + (i === 1 ? `, ${q.ends[0]}` : i === 5 ? `, ${q.ends[1]}` : "");
    const options = q.type === "yesno"
      ? `<div class="opts two">${option("yes", c.yes)}${option("no", c.no)}</div>`
      : `<div class="opts five">${[1, 2, 3, 4, 5].map((i) => option(i, i, scaleLabel(i))).join("")}</div>
         <div class="ends" aria-hidden="true"><span>${esc(q.ends[0])}</span><span>${esc(q.ends[1])}</span></div>`;
    return `
    ${p(fill(c.step, { n: n + 1, total: questions.length }), "step")}
    <div class="progress" aria-hidden="true">${questions.map((_, i) => `<i${i <= n ? ' class="on"' : ""}></i>`).join("")}</div>
    <fieldset><legend class="q question" tabindex="-1">${esc(q.text)}</legend>${options}</fieldset>
    <div class="actions">
      ${n > 0 ? `<button type="button" class="btn-link" data-act="prev">${esc(copy.back)}</button>` : "<span></span>"}
      <button type="button" class="btn-link" data-act="skip">${esc(c.skip)}</button>
      <button type="button" class="btn sm" data-act="next"${val === undefined ? " hidden" : ""}>${esc(n === questions.length - 1 ? c.done : c.next)}</button>
    </div>`;
  },

  telefoon: ({ copy, phoneData }, state) => `
    ${p(copy.phone.intro)}
    ${p(copy.phone.planned, "box")}
    ${p(copy.phone.choose)}
    ${phoneData.map((s) => `<div class="sw-row">
      <div><p class="sw-l" id="l-${s.id}">${esc(s.label)}</p><p class="sw-d" id="d-${s.id}">${state.sources[s.id] ? `<span class="tag">${esc(copy.example)}</span> ${esc(s.value)}` : esc(copy.phone.off)}</p></div>
      <button type="button" class="sw" role="switch" aria-checked="${state.sources[s.id]}" aria-labelledby="l-${s.id}" aria-describedby="d-${s.id}" data-act="toggle" data-key="${s.id}"><span></span></button>
    </div>`).join("")}
    ${go("week", copy.phone.next)}`,

  week: ({ copy, questions, phoneData }, state) => {
    const c = copy.week, w = weekSummary(questions, state.answers, phoneData, state.sources);
    return `
    ${p(c.lead[w.lead], "lead-line")}
    ${w.answers.length ? `<h3>${esc(c.answers)}</h3>${list(w.answers)}` : ""}
    <h3>${esc(c.phone)}${w.phone.length ? ` <span class="tag">${esc(copy.example)}</span>` : ""}</h3>
    ${w.phone.length ? list(w.phone) + p(c.phoneNote, "small-txt") : p(w.answers.length ? c.phoneOff : c.phoneOnly)}
    ${p(c.close, "box")}
    ${go("hulp", c.help)}
    <p>${go("telefoon", c.phoneLink, "btn-link")}</p>`;
  },

  hulp: ({ copy, support }) => `
    ${p(copy.help.intro, "lead-line")}
    ${p(copy.help.draft, "small-txt")}
    <ul class="svc-list">${support.map((s) => `<li class="svc card"><h3>${esc(s.name)}</h3>${p(s.text)}${s.link === "#"
      ? p(copy.help.noLink, "small-txt")
      : `<p><a href="${esc(s.link)}" target="_blank" rel="noopener noreferrer">${esc(copy.help.link)}<span class="sr">: ${esc(s.name)}</span></a></p>`}</li>`).join("")}</ul>
    ${p(copy.disclaimer, "disclaimer")}`,

  privacy: ({ copy }) => `
    <h3>${esc(copy.privacy.appTitle)}</h3>${list(copy.privacy.app)}
    <h3>${esc(copy.privacy.demoTitle)}</h3>${list(copy.privacy.demo)}`,
};

/** Een volledig scherm: de conceptbanner, de titelbalk en de inhoud. */
export function renderScreen(id, config, state) {
  const { copy } = config;
  const key = SCREENS.find(([s]) => s === id)[1];
  return `<div class="banner">${p(copy.banner, "demo-banner")}</div>
  <div class="scroll">
    <div class="appbar">${id === "welkom" ? "<span></span>" : `<a class="appbar-btn" href="#welkom">${esc(copy.welcome.nav)}</a>`}<h2 class="appbar-title" tabindex="-1">${esc(copy[key].title)}</h2><span></span></div>
    <div class="app-body">${BODY[id](config, state)}</div>
  </div>`;
}

export const renderIntro = ({ copy: { page } }) =>
  `${p(page.eyebrow, "eyebrow")}<h1>${esc(page.title)}</h1>${p(page.lead, "lead")}${p(page.note, "hint")}`;

export const renderNav = ({ copy }, current) =>
  `<h2 id="nav-h">${esc(copy.page.navTitle)}</h2>
  <ol>${SCREENS.map(([id, key]) => `<li><a href="#${id}"${id === current ? ' aria-current="page"' : ""}>${esc(copy[key].nav)}</a></li>`).join("")}</ol>
  <button type="button" class="btn-ghost" data-act="restart">${esc(copy.page.restart)}</button>`;

export const renderFooter = ({ copy: { footer } }) =>
  `<p>${esc(footer.names)}, <a href="${esc(footer.url)}">${esc(footer.site)}</a></p>`;
