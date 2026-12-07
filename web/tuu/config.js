// TUU-concept: alles wat waarschijnlijk verandert, staat in dit bestand.
// Na een wijziging: cd web && npm run build:tuu (kopieert naar published/tuu en draait de tests).

// ---------- Vragen: hoogstens 4, elk over te slaan ----------
// type "yesno":  week heeft de teksten yes en no.               heavy: "yes" of "no"
// type "scale5": week heeft low (1-2), mid (3) en high (4-5).   heavy: "low" of "high"
//                en ends: ["tekst bij 1", "tekst bij 5"]
// heavy = welk antwoord telt als "vroeg veel" voor de openingszin van Uw week.
// Voorbeeld van een schaalvraag:
//   { id: "energie", type: "scale5", text: "Hoeveel energie had u deze week?", ends: ["Weinig", "Veel"], heavy: "low",
//     week: { low: "U had weinig energie.", mid: "Uw energie was wisselend.", high: "U had veel energie." } },
export const questions = [
  // TODO na gesprek 9 dec: alle vragen zijn voorlopig
  { id: "studie", type: "yesno", text: "Was uw studie deze week goed te doen?", heavy: "no",
    week: { yes: "Uw studie was goed te doen.", no: "Uw studie vroeg veel van u." } },
  // TODO na gesprek 9 dec
  { id: "slaap", type: "yesno", text: "Hebt u deze week goed geslapen?", heavy: "no",
    week: { yes: "U hebt naar uw gevoel goed geslapen.", no: "U hebt naar uw gevoel minder goed geslapen." } },
  // TODO na gesprek 9 dec
  { id: "energie", type: "yesno", text: "Had u genoeg energie voor wat u wilde doen?", heavy: "no",
    week: { yes: "U had genoeg energie voor wat u wilde doen.", no: "U had minder energie dan u wilde." } },
  // TODO na gesprek 9 dec
  { id: "praten", type: "yesno", text: "Was er iemand met wie u kon praten als u dat wilde?", heavy: "no",
    week: { yes: "Er was iemand met wie u kon praten.", no: "U miste soms iemand om mee te praten." } },
];

// ---------- Telefoongegevens: verzonnen voorbeeldwaarden ----------
// on = staat aan bij het openen. value = op het scherm Telefoongegevens. week = zin in Uw week.
export const phoneData = [
  { id: "slaap", label: "Slaap", on: true, value: "Gemiddeld 6 uur en 50 minuten per nacht", week: "U sliep gemiddeld 6 uur en 50 minuten per nacht." },
  { id: "stappen", label: "Stappen", on: true, value: "Gemiddeld 5.200 per dag", week: "U zette gemiddeld 5.200 stappen per dag." },
  { id: "schermtijd", label: "Schermtijd", on: true, value: "Gemiddeld 4 uur en 10 minuten per dag", week: "U keek gemiddeld 4 uur en 10 minuten per dag op uw telefoon." },
  { id: "locatie", label: "Locatie", on: true, value: "Vooral thuis en op de universiteit", week: "U was vooral thuis en op de universiteit." },
];

// ---------- Hulp ----------
// link "#" = nog niet ingevuld: het scherm toont dan copy.help.noLink in plaats van een link.
export const support = [
  // TODO bevestigen met TUU
  { name: "Studieadviseur", text: "Voor vragen over uw studie, planning of vertraging.", link: "#" },
  // TODO bevestigen met TUU
  { name: "Mentoraat", text: "Voor een gesprek over hoe het gaat in uw studie.", link: "#" },
  // TODO bevestigen met TUU
  { name: "Studentenpastor", text: "Voor een gesprek over geloof, leven en wat u bezighoudt.", link: "#" },
  // TODO bevestigen met TUU
  { name: "Vertrouwenspersoon", text: "Voor een vertrouwelijk gesprek over ongewenst gedrag of onveiligheid.", link: "#" },
  // TODO bevestigen met TUU (113 en 0800-0113 zijn de landelijke nummers)
  { name: "Huisarts of 113 Zelfmoordpreventie", text: "Uw huisarts is er ook voor mentale klachten. Bij gedachten aan zelfdoding is 113 dag en nacht bereikbaar, via 113 of gratis via 0800 0113. Bij direct gevaar: 112.", link: "#" },
];

// ---------- Alle tekst op het scherm ----------
export const copy = {
  banner: "Concept voor een gesprek met de TUU. Voorbeeld, geen echte app. De TUU heeft niets afgesproken of goedgekeurd.",
  disclaimer: "Wij zijn studenten en geen medische professionals. CalmCampus stelt geen diagnose en behandelt niet. Bij zorgen raden we sterk aan een arts of de studentbegeleiding te spreken.",
  example: "Voorbeeld",
  back: "Terug",

  page: {
    skip: "Naar het voorbeeld",
    eyebrow: "CalmCampus",
    title: "Even stilstaan bij uw week",
    lead: "Een eerste schets van hoe CalmCampus er voor studenten van de TUU uit zou kunnen zien.",
    note: "Vragen, toon en contactpunten zijn voorlopig. Ze zouden samen met de TUU worden gekozen.",
    navTitle: "Alle schermen",
    restart: "Opnieuw beginnen",
    appLabel: "Voorbeeld van de app",
  },
  footer: { names: "Florian Braùn en Hélène David", site: "calmcampus.app", url: "https://calmcampus.app/" },

  welcome: {
    nav: "Welkom",
    title: "Welkom",
    lines: [
      "Eén keer per week kort stilstaan bij hoe het met u gaat.",
      "Een paar vragen, minder dan een minuut. U mag elke vraag overslaan.",
      "Daarna ziet u uw week in gewone woorden terug.",
    ],
    start: "Begin de check-in",
    privacy: "Lees over privacy",
  },
  checkin: {
    nav: "Wekelijkse check-in",
    title: "Check-in",
    step: "Vraag {n} van {total}",
    yes: "Ja",
    no: "Nee",
    scale: "{n} van 5",
    skip: "Overslaan",
    next: "Volgende",
    done: "Klaar",
  },
  phone: {
    nav: "Telefoongegevens",
    title: "Telefoongegevens",
    intro: "De app zou ook uw slaap, stappen, schermtijd en locatie meenemen, alleen op uw telefoon.",
    planned: "Dit is gepland en zit nog niet in de huidige versie van de app. De waarden hieronder zijn verzonnen voorbeelden. Dit voorbeeld leest niets van uw telefoon.",
    choose: "U kiest zelf wat meetelt. Alles uitzetten mag ook.",
    off: "Staat uit",
    next: "Bekijk uw week",
  },
  week: {
    nav: "Uw week",
    title: "Uw week",
    // Openingszin, alleen op basis van de antwoorden.
    lead: {
      none: "U hebt geen vragen beantwoord. Dat is prima.",
      light: "Zo te lezen was het een week die goed te doen was.",
      mixed: "Zo te lezen was het een week met twee kanten.",
      heavy: "Zo te lezen was het een week die veel van u vroeg.",
    },
    answers: "Wat u zelf vertelde",
    phone: "Van uw telefoon",
    phoneNote: "Verzonnen waarden. Dit is gepland en zit nog niet in de huidige versie van de app.",
    phoneOff: "Alle telefoongegevens staan uit. Uw antwoorden zijn genoeg.",
    phoneOnly: "Alle telefoongegevens staan uit.",
    close: "Dit is een algemeen beeld. U weet zelf het beste hoe uw week was.",
    help: "Bekijk hulp bij de TUU",
    phoneLink: "Telefoongegevens aanpassen",
  },
  help: {
    nav: "Hulp bij de TUU",
    title: "Hulp bij de TUU",
    intro: "Als u wilt, kunt u hier terecht.",
    draft: "Voorbeeldlijst, nog niet bevestigd door de TUU.",
    noLink: "Link nog niet ingevuld",
    link: "Meer informatie",
  },
  privacy: {
    nav: "Privacy",
    title: "Privacy",
    appTitle: "In de app",
    app: [
      "Uw antwoorden en telefoongegevens zouden op uw telefoon blijven.",
      "Ze zouden nooit naar een server, de universiteit of het team van CalmCampus gaan.",
      "Er zouden geen accounts en geen analytics zijn.",
    ],
    demoTitle: "In dit voorbeeld",
    demo: [
      "Uw keuzes staan alleen in het geheugen van deze pagina. Ze verdwijnen als u de pagina sluit of vernieuwt.",
      "Deze pagina gebruikt geen cookies en geen analytics. De webhost kan gewone serverlogs bijhouden, zoals bij elke website.",
    ],
  },
};
