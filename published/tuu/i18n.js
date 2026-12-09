// TUU-concept: de taal kiezen en de instellingen (config.js) met de tekst van die taal samenvoegen.
// Geen DOM, zodat test/tuu.test.mjs elke taal kan controleren.
import * as settings from "./config.js";
import nl from "./strings.nl.js";
import en from "./strings.en.js";

export const STRINGS = { nl, en };
export const LANGUAGES = settings.languages;

/** De taal uit ?lang=, anders de taal van de pagina (en/index.html), anders Nederlands. */
export function pickLanguage(search, pageLang) {
  const asked = new URLSearchParams(search).get("lang");
  if (LANGUAGES.includes(asked)) return asked;
  return LANGUAGES.includes(pageLang) ? pageLang : LANGUAGES[0];
}

/** Alles wat screens.js nodig heeft, in één taal: { lang, questions, phoneData, support, copy, meta }. */
export function configFor(lang) {
  const s = STRINGS[lang];
  return {
    lang,
    strings: s,
    meta: s.meta,
    copy: s.copy,
    questions: settings.questions.map((q) => ({ ...q, ...s.questions[q.id] })),
    phoneData: settings.phoneData.map((d) => ({ ...d, ...s.phoneData[d.id] })),
    support: settings.support.map((x) => ({ ...x, ...s.support[x.id] })),
  };
}
