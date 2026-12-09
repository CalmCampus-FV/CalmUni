// CalmCampus dans UNIL Campus : maquette interactive. Aucun appel réseau, aucun stockage :
// tout l'état (cas, réponses, données, langue) vit en mémoire et disparaît au rechargement.
// Le texte est dans strings.fr.js et strings.en.js, le HTML dans views.js.
import { CASES } from "./logic.js";
import {
  STRINGS, LANGUAGES, pickLanguage, renderBanner, renderFooter, renderHealth, renderHome, renderIntro, renderLang,
  renderOffer, renderSheet, renderSim,
} from "./views.js";

const $ = (s, el = document) => el.querySelector(s);
// La langue de cette page : fr sur /unil/, en sur /unil/en/.
const pageLang = $('meta[name="cc-lang"]')?.content ?? "fr";
let lang = pickLanguage(location.search, pageLang);
let S = STRINGS[lang];

// ---------- État (en mémoire seulement) ----------
const state = {};
function resetState(caseId) {
  const c = CASES[caseId];
  Object.assign(state, {
    caseId,
    view: "home",          // home | health
    cardDismissed: false,
    done: false,
    answers: { ...c.answers },
    data: { ...c.data },
    sheet: null,           // null | { step }
    announce: "",
  });
}

// ---------- Rendu ----------
const view = $("#phone-view");
const layer = $("#sheet-layer");
let lastFocus = null;

/** Tout ce qui est hors du téléphone et dépend de la langue : html lang, titre, meta, page, pied de page. */
function renderPage() {
  document.documentElement.lang = S.lang.html;
  document.title = S.meta.title;
  const set = (sel, v) => $(sel)?.setAttribute("content", v);
  set('meta[name="description"]', S.meta.description);
  set('meta[property="og:title"]', S.meta.title);
  set('meta[property="og:description"]', S.meta.ogDescription);
  set('meta[property="og:image:alt"]', S.meta.imageAlt);
  set('meta[property="og:locale"]', S.lang.locale);
  set('meta[property="og:locale:alternate"]', STRINGS[LANGUAGES.find((l) => l !== lang)].lang.locale);
  set('meta[name="twitter:title"]', S.meta.title);
  set('meta[name="twitter:description"]', S.meta.twitterDescription);
  $(".skip").textContent = S.page.skip;
  $("#maquette").setAttribute("aria-label", S.page.stageLabel);
  $("#lang-slot").innerHTML = renderLang(lang);
  $("#banner").innerHTML = renderBanner(S);
  $("#intro").innerHTML = renderIntro(S);
  $("#sim").innerHTML = renderSim(S, state.caseId);
  $("#stage-disc").textContent = S.page.disclaimer;
  $("#offer").innerHTML = renderOffer(S);
  $("#foot").innerHTML = renderFooter(S);
}

function renderPhoneSheet(focus = true) {
  if (!state.sheet) { layer.hidden = true; layer.innerHTML = ""; view.inert = false; return; }
  layer.hidden = false;
  view.inert = true;
  layer.innerHTML = renderSheet(S, state);
  if (!focus) return;
  const target = state.sheet.step === 4 ? $(".thanks-h", layer)
    : $("input:checked", layer) || $("input, textarea", layer);
  target?.focus();
}

function render({ focus = null } = {}) {
  view.innerHTML = state.view === "health" ? renderHealth(S, state, lang) : renderHome(S, state);
  renderPhoneSheet(false);
  if (focus === "title") $(".appbar-title", view)?.focus();
  else if (focus) $(focus, view)?.focus();
}

/** Autre langue : même cas, mêmes réponses, même écran et même feuille ; le focus reste sur le bouton de langue. */
function switchLanguage() {
  lang = LANGUAGES.find((l) => l !== lang);
  S = STRINGS[lang];
  const url = new URL(location.href);
  if (lang === pageLang) url.searchParams.delete("lang"); else url.searchParams.set("lang", lang);
  history.replaceState(null, "", url);
  const scroll = view.scrollTop;
  const note = $("#q-note", layer)?.value;
  if (note !== undefined) state.answers.note = note;
  renderPage();
  render();
  view.scrollTop = scroll;
  $("#lang-toggle").focus();
}

// ---------- Actions ----------
function openSheet() {
  lastFocus = document.activeElement;
  state.sheet = { step: 0 };
  renderPhoneSheet();
}
function closeSheet() {
  const wasDone = state.sheet?.step === 4;
  state.sheet = null;
  if (!wasDone) state.announce = S.announce.postponed;
  render();
  const back = (lastFocus && document.contains(lastFocus) && lastFocus) || $('[data-act="health"]', view) || $(".appbar-title", view);
  back?.focus();
}

layer.addEventListener("change", (e) => {
  const m = e.target.name?.match(/^q-(\w+)$/);
  if (!m) return;
  state.answers[m[1]] = Number(e.target.value);
  const next = $('[data-act="next"]', layer);
  if (next) next.textContent = S.sheet.next;
});
layer.addEventListener("input", (e) => { if (e.target.id === "q-note") state.answers.note = e.target.value; });

document.addEventListener("click", (e) => {
  if (e.target.closest("#lang-toggle")) { switchLanguage(); return; }
  if (e.target.closest("#reset")) { setCase(state.caseId); return; }
  if (e.target.closest("#jump-result")) { lastFocus = $("#jump-result"); setCase(state.caseId, { jump: true }); return; }
  const b = e.target.closest("[data-act]");
  if (!b) return;
  const act = b.dataset.act;
  if (act === "open") openSheet();
  else if (act === "later") {
    state.cardDismissed = true;
    state.announce = S.announce.later;
    render({ focus: '[data-act="health"]' });
  } else if (act === "health") {
    state.sheet = null; state.view = "health"; state.announce = "";
    render({ focus: "title" });
    view.scrollTop = 0;
  } else if (act === "home") {
    state.view = "home"; state.announce = "";
    render({ focus: '[data-act="health"]' });
  } else if (act === "next") { state.sheet.step++; renderPhoneSheet(); }
  else if (act === "prev") { state.sheet.step--; renderPhoneSheet(); }
  else if (act === "finish") { state.done = true; state.sheet.step = 4; state.announce = ""; render(); renderPhoneSheet(); }
  else if (act === "close") closeSheet();
  else if (act === "toggle") {
    const k = b.dataset.key;
    state.data[k] = !state.data[k];
    b.setAttribute("aria-checked", String(state.data[k]));
  }
});

// Clavier : Échap ferme la feuille, Tab reste dans la feuille tant qu'elle est ouverte.
document.addEventListener("keydown", (e) => {
  if (!state.sheet) return;
  if (e.key === "Escape") { e.preventDefault(); closeSheet(); return; }
  if (e.key !== "Tab") return;
  const f = [...layer.querySelectorAll("button, a[href], input:not([type=radio]), input[type=radio]:checked, textarea")]
    .filter((el) => !el.disabled && el.offsetParent !== null);
  const radios = layer.querySelectorAll("input[type=radio]");
  if (radios.length && !layer.querySelector("input[type=radio]:checked")) f.unshift(radios[0]);
  if (!f.length) return;
  const first = f[0], last = f[f.length - 1];
  if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
  else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
});

// ---------- Simulateur ----------
function setCase(id, { jump = false } = {}) {
  resetState(id);
  $("#case-letter").textContent = id;
  $("#case-logic").textContent = S.cases[id].logic;
  if (jump) { state.done = true; state.sheet = { step: 4 }; }
  render();
  renderPhoneSheet(jump);
}
document.addEventListener("change", (e) => { if (e.target.name === "case") setCase(e.target.value); });

// ?cas=B ouvre directement un cas (utile pour les captures d'écran), ?lang=en en anglais.
const fromUrl = new URLSearchParams(location.search).get("cas")?.toUpperCase();
resetState(CASES[fromUrl] ? fromUrl : "A");
renderPage();
render();
