// TUU-concept: navigatie en knoppen. Geen netwerk, geen opslag: alles staat in het geheugen
// en verdwijnt bij vernieuwen. Alleen de naam van het scherm staat in de adresbalk (#week).
import * as config from "./config.js";
import { SCREENS, initialState, renderFooter, renderIntro, renderNav, renderScreen } from "./screens.js";

const $ = (s) => document.querySelector(s);
const app = $("#app");
const known = (id) => SCREENS.some(([s]) => s === id);
const fromHash = () => location.hash.slice(1);

let state = initialState(config);
let screen = known(fromHash()) ? fromHash() : "welkom";

function render(focus) {
  app.innerHTML = renderScreen(screen, config, state);
  $("#nav").innerHTML = renderNav(config, screen);
  if (!focus) return;
  $(focus)?.focus({ preventScroll: true });
  if (app.getBoundingClientRect().top < 0) app.scrollIntoView();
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

$(".skip").textContent = config.copy.page.skip;
$("#stage").setAttribute("aria-label", config.copy.page.appLabel);
$("#intro").innerHTML = renderIntro(config);
$("#footer").innerHTML = renderFooter(config);
render();
