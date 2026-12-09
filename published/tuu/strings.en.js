// TUU concept: all English text. Same keys as strings.nl.js (test/tuu.test.mjs checks this).
// Formal, plain English for adult students; the Dutch is the source.
// After a change: cd web && npm run build:tuu
export default {
  lang: {
    code: "en",
    name: "English",
    locale: "en_GB"
  },
  meta: {
    title: "CalmCampus: concept for a conversation",
    description: "A first sketch of how CalmCampus could look for students at the TUU.",
    noscript: "Turn on JavaScript to see this example."
  },
  questions: {
    studie: {
      text: "Was your study manageable this week, alongside your other responsibilities?",
      week: {
        yes: "Your study was manageable.",
        no: "Your study asked a lot of you."
      }
    },
    slaap: {
      text: "Did you sleep well this week?",
      week: {
        yes: "You felt you slept well.",
        no: "You felt you slept less well."
      }
    },
    energie: {
      text: "Did you have enough energy for what you wanted to do?",
      week: {
        yes: "You had enough energy for what you wanted to do.",
        no: "You had less energy than you wanted."
      }
    },
    praten: {
      text: "Was there someone you could talk to when you wanted?",
      week: {
        yes: "There was someone you could talk to.",
        no: "At times you missed someone to talk to."
      }
    }
  },
  phoneData: {
    slaap: {
      label: "Sleep",
      value: "On average 6 hours and 50 minutes a night",
      week: "You slept 6 hours and 50 minutes a night on average."
    },
    stappen: {
      label: "Steps",
      value: "On average 5,200 a day",
      week: "You took 5,200 steps a day on average."
    },
    schermtijd: {
      label: "Screen time",
      value: "On average 4 hours and 10 minutes a day",
      week: "You spent 4 hours and 10 minutes a day on your phone on average."
    }
  },
  support: {
    studieadviseur: {
      name: "Study adviser (Studieadviseur)",
      text: "For questions about your studies, planning or delays."
    },
    mentoraat: {
      name: "Mentoring (Mentoraat)",
      text: "For a conversation about how your studies are going."
    },
    studentenpastor: {
      name: "Student chaplain (Studentenpastor)",
      text: "For a conversation about faith, life and what is on your mind."
    },
    vertrouwenspersoon: {
      name: "Confidential adviser (Vertrouwenspersoon)",
      text: "For a confidential conversation about unwanted behaviour or feeling unsafe."
    },
    huisarts: {
      name: "GP or 113 Suicide Prevention (Huisarts of 113 Zelfmoordpreventie)",
      text: "Your GP is also there for mental health concerns. If you have thoughts of suicide, 113 is available day and night, on 113 or free of charge on 0800 0113. In immediate danger: 112."
    }
  },
  copy: {
    banner: "Unofficial concept for a conversation with the TUU. Example, not a real app. The TUU has not agreed to or approved anything.",
    disclaimer: "We are students, not medical professionals. CalmCampus does not diagnose or treat. We strongly suggest speaking to a doctor or student support.",
    example: "Example",
    back: "Back",
    page: {
      skip: "Go to the example",
      eyebrow: "CalmCampus",
      title: "A moment to look back on your week",
      lead: "A first sketch of how CalmCampus could look for students at the TUU.",
      note: "The tone and the contact points are provisional. They would be chosen together with the TUU.",
      navTitle: "All screens",
      restart: "Start again",
      appLabel: "Example of the app"
    },
    footer: {
      names: "Florian Braùn and Hélène David",
      site: "calmcampus.app",
      url: "https://calmcampus.app/"
    },
    welcome: {
      nav: "Welcome",
      title: "Welcome",
      lines: [
        "Once a week, a short moment to look at how you are doing.",
        "A few questions, less than a minute. You may skip any question.",
        "Afterwards, you see your week again in plain words."
      ],
      start: "Start the check-in",
      privacy: "Read about privacy"
    },
    checkin: {
      nav: "Weekly check-in",
      title: "Check-in",
      step: "Question {n} of {total}",
      yes: "Yes",
      no: "No",
      scale: "{n} of 5",
      skip: "Skip",
      next: "Next",
      done: "Done"
    },
    phone: {
      nav: "Phone data",
      title: "Phone data",
      intro: "The iPhone app is designed to read health data, such as sleep and steps, and screen time, only on the phone.",
      planned: "Reading phone data is planned and not in the current version yet. Here these are examples, not your real data: the values below are made up, and this example reads nothing from your phone.",
      choose: "You choose what counts. You may also switch everything off.",
      off: "Off",
      next: "See your week"
    },
    week: {
      nav: "Your week",
      title: "Your week",
      lead: {
        none: "You did not answer any questions. That is fine.",
        light: "From your answers, it was a manageable week.",
        mixed: "From your answers, it was a week with two sides.",
        heavy: "From your answers, it was a week that asked a lot of you."
      },
      answers: "What you said",
      phone: "From your phone",
      phoneNote: "Made-up values. This is planned and not in the current version of the app yet.",
      phoneOff: "All phone data is switched off. Your answers are enough.",
      phoneOnly: "All phone data is switched off.",
      close: "This is a general picture. You know best how your week was.",
      help: "See support at the TUU",
      phoneLink: "Change phone data"
    },
    help: {
      nav: "Support at the TUU",
      title: "Support at the TUU",
      intro: "If you wish, you can turn to these.",
      draft: "Links to public pages. The TUU has not confirmed this list.",
      noLink: "Link not added yet",
      link: "More information",
      otherLang: {
        badge: "NL",
        note: "(in Dutch, opens in a new tab)"
      }
    },
    privacy: {
      nav: "Privacy",
      title: "Privacy",
      appTitle: "In the app",
      app: [
        "Your answers and phone data would stay on your phone.",
        "They would never go to a server, the university or the CalmCampus team.",
        "There would be no accounts and no analytics."
      ],
      demoTitle: "In this example",
      demo: [
        "Your choices are only kept in the memory of this page. They disappear when you close or reload the page.",
        "This page uses no cookies and no analytics. The web host may keep ordinary server logs, as with any website."
      ]
    }
  }
};
