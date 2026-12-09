// TUU-concept: navigatie, knoppen en taal. Geen netwerk, geen opslag: alles staat in het geheugen
// en verdwijnt bij vernieuwen. Alleen het scherm (#week) en de taal (?lang=en) staan in de adresbalk.
import { configFor, pickLanguage } from "./i18n.js";
import { SCREENS, initialState, renderFooter, renderIntro, renderLang, renderNav, renderScreen } from "./screens.js";

const $ = (s) => document.querySelector(s);
const app = $("#app");
const known = (id) => SCREENS.some(([s]) => s === id);
const fromHash = () => location.hash.slice(1);
// De taal van deze pagina: nl op /tuu/, en op /tuu/en/.
const pageLang = document.querySelector('meta[name="cc-lang"]')?.content ?? document.documentElement.lang;

let config = configFor(pickLanguage(location.search, pageLang));
let state = initialState(config);
let screen = known(fromHash()) ? fromHash() : "welkom";

function render(focus) {
  app.innerHTML = renderScreen(screen, config, state);
  $("#nav").innerHTML = renderNav(config, screen);
  if (!focus) return;
  $(focus)?.focus({ preventScroll: true });
  if (app.getBoundingClientRect().top < 0) app.scrollIntoView();
}

/** Alles buiten het telefoonscherm dat van de taal afhangt: html lang, titel, meta, kop, uitleg, voettekst. */
function renderPage() {
  const { meta, copy, strings } = config;
  document.documentElement.lang = config.lang;
  document.title = meta.title;
  const set = (sel, v) => document.querySelector(sel)?.setAttribute("content", v);
  set('meta[name="description"]', meta.description);
  set('meta[property="og:title"]', meta.title);
  set('meta[property="og:description"]', meta.description);
  set('meta[property="og:locale"]', strings.lang.locale);
  set('meta[property="og:locale:alternate"]', configFor(config.lang === "nl" ? "en" : "nl").strings.lang.locale);
  set('meta[name="twitter:title"]', meta.title);
  set('meta[name="twitter:description"]', meta.description);
  $(".skip").textContent = copy.page.skip;
  $("#stage").setAttribute("aria-label", copy.page.appLabel);
  $("#intro").innerHTML = renderIntro(config);
  $("#footer").innerHTML = renderFooter(config);
  $("#lang-slot").innerHTML = renderLang(config);
}

/** Andere taal: zelfde scherm, antwoorden en schakelaars; de focus blijft op de taalknop. */
function switchLanguage() {
  config = configFor(config.lang === "nl" ? "en" : "nl");
  const url = new URL(location.href);
  if (config.lang === pageLang) url.searchParams.delete("lang"); else url.searchParams.set("lang", config.lang);
  history.replaceState(null, "", url);
  renderPage();
  render();
  $("#lang-toggle").focus();
}

function open(id) {
  if (fromHash() === id) { screen = id; render(".appbar-title"); }
  else location.hash = id;
}

addEventListener("hashchange", () => {
  const id = fromHash() || "welkom";
  if (!known(id)) return;
  if (id === "checkin" && screen !== "checkin") state.step = 0;
  screen = id;
  render(".appbar-title");
});

app.addEventListener("change", (e) => {
  if (e.target.name !== "answer") return;
  const q = config.questions[state.step];
  state.answers[q.id] = q.type === "scale5" ? Number(e.target.value) : e.target.value;
  app.querySelector('[data-act="next"]').hidden = false;
});

document.addEventListener("click", (e) => {
  if (e.target.closest("#lang-toggle")) { switchLanguage(); return; }
  const b = e.target.closest("[data-act]");
  if (!b) return;
  const act = b.dataset.act;
  if (act === "skip" || act === "next") {
    if (act === "skip") delete state.answers[config.questions[state.step].id];
    if (state.step === config.questions.length - 1) open("telefoon");
    else { state.step++; render(".q"); }
  } else if (act === "prev") { state.step--; render(".q"); }
  else if (act === "toggle") {
    state.sources[b.dataset.key] = !state.sources[b.dataset.key];
    const scroll = app.querySelector(".scroll").scrollTop;
    render();
    app.querySelector(".scroll").scrollTop = scroll;
    $(`[data-key="${b.dataset.key}"]`).focus({ preventScroll: true });
  } else if (act === "restart") { state = initialState(config); open("welkom"); }
});

renderPage();
render();
