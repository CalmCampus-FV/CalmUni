// TUU-concept: de instellingen zonder tekst. Alle tekst staat in strings.nl.js (Nederlands, standaard)
// en strings.en.js (Engels), met dezelfde sleutels.
// Na een wijziging: cd web && npm run build:tuu (kopieert naar published/tuu en draait de tests).

// ---------- Vragen: hoogstens 4, elk over te slaan ----------
// type "yesno":  de tekst heeft week.yes en week.no.                   heavy: "yes" of "no"
// type "scale5": de tekst heeft week.low (1-2), mid (3) en high (4-5)  heavy: "low" of "high"
//                en ends: ["tekst bij 1", "tekst bij 5"]
// heavy = welk antwoord telt als "vroeg veel" voor de openingszin van Uw week.
// Voorbeeld van een schaalvraag:
//   hier:            { id: "energie", type: "scale5", heavy: "low" }
//   strings.nl.js:   energie: { text: "Hoeveel energie had u deze week?", ends: ["Weinig", "Veel"],
//                      week: { low: "U had weinig energie.", mid: "Uw energie was wisselend.", high: "U had veel energie." } }
export const questions = [
  { id: "studie", type: "yesno", heavy: "no" },
  { id: "slaap", type: "yesno", heavy: "no" },
  { id: "energie", type: "yesno", heavy: "no" },
  { id: "praten", type: "yesno", heavy: "no" },
];

// ---------- Telefoongegevens: verzonnen voorbeeldwaarden ----------
// on = staat aan bij het openen. De teksten (label, value, week) staan in strings.*.js.
export const phoneData = [
  { id: "slaap", on: true },
  { id: "stappen", on: true },
  { id: "schermtijd", on: true },
];

// ---------- Hulp ----------
// link "#" = nog niet ingevuld: het scherm toont dan copy.help.noLink in plaats van een link.
// lang = de taal van de gelinkte pagina (alle TUU-pagina's en 113.nl zijn Nederlands).
export const support = [
  { id: "studieadviseur", link: "https://tuu.nl/contact/", lang: "nl" },
  // TODO bevestigen met TUU
  { id: "mentoraat", link: "#", lang: "nl" },
  // TODO bevestigen met TUU
  { id: "studentenpastor", link: "#", lang: "nl" },
  { id: "vertrouwenspersoon", link: "https://tuu.nl/over-ons/bestuur-en-organisatie/", lang: "nl" },
  { id: "huisarts", link: "https://www.113.nl/", lang: "nl" },
];

// ---------- Talen ----------
// De eerste is de standaard. ?lang=en kiest Engels; er wordt niets opgeslagen.
export const languages = ["nl", "en"];
