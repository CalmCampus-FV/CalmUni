// TUU-concept: alle Nederlandse tekst. De Engelse versie staat in strings.en.js, met dezelfde sleutels.
// Instellingen zonder tekst (ids, volgorde, links, wat aan staat) staan in config.js.
// Na een wijziging: cd web && npm run build:tuu
export default {
  lang: {
    code: "nl",
    name: "Nederlands",
    locale: "nl_NL"
  },
  meta: {
    title: "CalmCampus: concept voor een gesprek",
    description: "Een eerste schets van hoe CalmCampus er voor studenten van de TUU uit zou kunnen zien.",
    noscript: "Zet JavaScript aan om dit voorbeeld te bekijken."
  },
  questions: {
    studie: {
      text: "Was uw studie deze week goed te doen, naast uw andere taken?",
      week: {
        yes: "Uw studie was goed te doen.",
        no: "Uw studie vroeg veel van u."
      }
    },
    slaap: {
      text: "Hebt u deze week goed geslapen?",
      week: {
        yes: "U hebt naar uw gevoel goed geslapen.",
        no: "U hebt naar uw gevoel minder goed geslapen."
      }
    },
    energie: {
      text: "Had u genoeg energie voor wat u wilde doen?",
      week: {
        yes: "U had genoeg energie voor wat u wilde doen.",
        no: "U had minder energie dan u wilde."
      }
    },
    praten: {
      text: "Was er iemand met wie u kon praten als u dat wilde?",
      week: {
        yes: "Er was iemand met wie u kon praten.",
        no: "U miste soms iemand om mee te praten."
      }
    }
  },
  phoneData: {
    slaap: {
      label: "Slaap",
      value: "Gemiddeld 6 uur en 50 minuten per nacht",
      week: "U sliep gemiddeld 6 uur en 50 minuten per nacht."
    },
    stappen: {
      label: "Stappen",
      value: "Gemiddeld 5.200 per dag",
      week: "U zette gemiddeld 5.200 stappen per dag."
    },
    schermtijd: {
      label: "Schermtijd",
      value: "Gemiddeld 4 uur en 10 minuten per dag",
      week: "U keek gemiddeld 4 uur en 10 minuten per dag op uw telefoon."
    }
  },
  support: {
    studieadviseur: {
      name: "Studieadviseur",
      text: "Voor vragen over uw studie, planning of vertraging."
    },
    mentoraat: {
      name: "Mentoraat",
      text: "Voor een gesprek over hoe het gaat in uw studie."
    },
    studentenpastor: {
      name: "Studentenpastor",
      text: "Voor een gesprek over geloof, leven en wat u bezighoudt."
    },
    vertrouwenspersoon: {
      name: "Vertrouwenspersoon",
      text: "Voor een vertrouwelijk gesprek over ongewenst gedrag of onveiligheid."
    },
    huisarts: {
      name: "Huisarts of 113 Zelfmoordpreventie",
      text: "Uw huisarts is er ook voor mentale klachten. Bij gedachten aan zelfdoding is 113 dag en nacht bereikbaar, via 113 of gratis via 0800 0113. Bij direct gevaar: 112."
    }
  },
  copy: {
    banner: "Onofficieel concept voor een gesprek met de TUU. Voorbeeld, geen echte app. De TUU heeft niets afgesproken of goedgekeurd.",
    disclaimer: "Wij zijn studenten en geen medische professionals. CalmCampus stelt geen diagnose en behandelt niet. Bij zorgen raden we sterk aan een arts of de studentbegeleiding te spreken.",
    example: "Voorbeeld",
    back: "Terug",
    page: {
      skip: "Naar het voorbeeld",
      eyebrow: "CalmCampus",
      title: "Even stilstaan bij uw week",
      lead: "Een eerste schets van hoe CalmCampus er voor studenten van de TUU uit zou kunnen zien.",
      note: "Toon en contactpunten zijn voorlopig. Ze zouden samen met de TUU worden gekozen.",
      navTitle: "Alle schermen",
      restart: "Opnieuw beginnen",
      appLabel: "Voorbeeld van de app"
    },
    footer: {
      names: "Florian Braùn en Hélène David",
      site: "calmcampus.app",
      url: "https://calmcampus.app/"
    },
    welcome: {
      nav: "Welkom",
      title: "Welkom",
      lines: [
        "Eén keer per week kort stilstaan bij hoe het met u gaat.",
        "Een paar vragen, minder dan een minuut. U mag elke vraag overslaan.",
        "Daarna ziet u uw week in gewone woorden terug."
      ],
      start: "Begin de check-in",
      privacy: "Lees over privacy"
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
      done: "Klaar"
    },
    phone: {
      nav: "Telefoongegevens",
      title: "Telefoongegevens",
      intro: "De app zou ook uw slaap, stappen en schermtijd meenemen, alleen op uw telefoon.",
      planned: "Dit is gepland en zit nog niet in de huidige versie van de app. De waarden hieronder zijn verzonnen voorbeelden. Dit voorbeeld leest niets van uw telefoon.",
      choose: "U kiest zelf wat meetelt. Alles uitzetten mag ook.",
      off: "Staat uit",
      next: "Bekijk uw week"
    },
    week: {
      nav: "Uw week",
      title: "Uw week",
      lead: {
        none: "U hebt geen vragen beantwoord. Dat is prima.",
        light: "Zo te lezen was het een week die goed te doen was.",
        mixed: "Zo te lezen was het een week met twee kanten.",
        heavy: "Zo te lezen was het een week die veel van u vroeg."
      },
      answers: "Wat u zelf vertelde",
      phone: "Van uw telefoon",
      phoneNote: "Verzonnen waarden. Dit is gepland en zit nog niet in de huidige versie van de app.",
      phoneOff: "Alle telefoongegevens staan uit. Uw antwoorden zijn genoeg.",
      phoneOnly: "Alle telefoongegevens staan uit.",
      close: "Dit is een algemeen beeld. U weet zelf het beste hoe uw week was.",
      help: "Bekijk hulp bij de TUU",
      phoneLink: "Telefoongegevens aanpassen"
    },
    help: {
      nav: "Hulp bij de TUU",
      title: "Hulp bij de TUU",
      intro: "Als u wilt, kunt u hier terecht.",
      draft: "Links naar openbare pagina's. De TUU heeft deze lijst niet bevestigd.",
      noLink: "Link nog niet ingevuld",
      link: "Meer informatie",
      otherLang: {
        badge: "EN",
        note: "(in het Engels, opent in een nieuw tabblad)"
      }
    },
    privacy: {
      nav: "Privacy",
      title: "Privacy",
      appTitle: "In de app",
      app: [
        "Uw antwoorden en telefoongegevens zouden op uw telefoon blijven.",
        "Ze zouden nooit naar een server, de universiteit of het team van CalmCampus gaan.",
        "Er zouden geen accounts en geen analytics zijn."
      ],
      demoTitle: "In dit voorbeeld",
      demo: [
        "Uw keuzes staan alleen in het geheugen van deze pagina. Ze verdwijnen als u de pagina sluit of vernieuwt.",
        "Deze pagina gebruikt geen cookies en geen analytics. De webhost kan gewone serverlogs bijhouden, zoals bij elke website."
      ]
    }
  }
};
