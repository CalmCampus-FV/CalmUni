// CalmCampus in UNIL Campus: all English text. Same keys as strings.fr.js (test/unil.test.mjs checks
// this); the French is the source. Service names, numbers, e-mails and links are in views.js.
export default {
  lang: { code: "en", html: "en", name: "English", locale: "en_GB" },
  meta: {
    title: "Unofficial demo: a mockup of CalmCampus in UNIL Campus",
    description: "A demo made by students: CalmCampus built discreetly into UNIL Campus. A mockup, not the official app.",
    ogDescription: "A demo made by students: CalmCampus built discreetly into UNIL Campus. The data never leaves the phone.",
    imageAlt: "Unofficial demo: what CalmCampus could look like in UNIL Campus. Mockup.",
    twitterDescription: "A demo made by students: CalmCampus built discreetly into UNIL Campus.",
  },

  // ---------- The page around the phone ----------
  page: {
    skip: "Go to the mockup",
    banner: { strong: "Mockup:", text: "what CalmCampus could look like in UNIL Campus. This is not the official app and CalmCampus is not affiliated with UNIL." },
    eyebrow: "Unofficial demo",
    title: "A discreet wellbeing check-in, inside UNIL Campus",
    lead: "A demo made by students: CalmCampus built discreetly into UNIL Campus.",
    points: [
      { strong: "Built into the existing app.", text: "A small card once a week and a “Health and wellbeing” section. No extra app to download." },
      { strong: "With the UNIL Campus team or provider.", text: "We would build the module; UNIL would decide on the integration and approve every text." },
      { strong: "The data never leaves the phone.", text: "Neither CalmCampus nor UNIL receives any answers or data." },
    ],
    sim: {
      title: "Simulate a student",
      hint: "Choose a case, then tap the card in the phone and answer the questions (filled in for the case, and you can change them). The “Health and wellbeing” section is at the bottom of the app’s list.",
      legend: "Simulated case",
      logicTitle: "Logic of case",
      jump: "Go straight to the final screen",
      reset: "Start again",
      simulated: "The previous weeks and the sleep data are simulated for the demo.",
      notes: [
        "Three questions from 1 to 5 and an optional note: this is a starting point. The questions and the tone would be chosen with UNIL’s psychologists.",
        "The weekly check-in is designed for the whole semester, including busier periods such as exams, with the same tone.",
        "In this demo, only sleep can be used, as optional context, and it never changes the message. The iPhone app is designed to also read screen time and steps, handled only on the phone. This is not in the current version of the app yet.",
      ],
    },
    stageLabel: "Phone mockup: UNIL Campus with CalmCampus",
    disclaimer: "CalmCampus is a prototype. We are students, not medical professionals. CalmCampus does not diagnose or treat. We strongly suggest speaking to a doctor or the UNIL services.",
    offer: {
      title: "Conditions",
      // An offer to UNIL, kept conditional: nothing here says a test is running or has taken place.
      conditions: "A free test with real students, for as long as UNIL wishes. After that, possibly, a licence at a price we agree together.",
      free: "Students never pay. No data sold, no advertising.",
      privacyTitle: "Data protection",
      privacy: "Answers and sleep data stay on the student’s phone. CalmCampus and UNIL receive no personal data. The module is designed for the Swiss Federal Act on Data Protection (FADP, revised in 2023, often called the nFADP): no collection, so no transfer and no processing on our side.",
      noTracking: "This page itself contains no tracking or statistics tools.",
      contactTitle: "Contact",
      booking: "Book a 20-minute call",
    },
    footer: "Hélène David & Florian Braùn, co-founders of CalmCampus",
  },

  // ---------- The simulated cases (the logic is in logic.js) ----------
  cases: {
    A: {
      title: "A normal week",
      sleepContext: "close to usual",
      logic: "Answers around the average: only the thank-you screen appears. No message, no extra link.",
    },
    B: {
      title: "A difficult week",
      sleepContext: "a little shorter than usual",
      logic: "A single lower week: a reassuring word and a discreet link to the services, without urging the student to see someone.",
    },
    C: {
      title: "Several difficult weeks",
      sleepContext: "shorter than usual for three weeks",
      logic: "Three lower weeks in a row (mood and sleep): a calm word in the spirit of case B, a single link to the Health and wellbeing guide and a small line with the emergency numbers. No pressure and no urging to see someone.",
    },
    D: {
      title: "Declines access to data",
      logic: "Sleep switched off, no phone data: everything works with the three answers alone. The message follows the same rules as in the other cases. Sleep data, when switched on, never changes the message.",
    },
  },

  // ---------- The host app (UNIL Campus, existing content, not simulated) ----------
  host: {
    home: "Home",
    listLabel: "UNIL Campus sections (existing content, not simulated)",
    list: ["My timetable", "My grades", "Course materials", "Restaurants", "News", "Events", "Campuscard", "Directory", "Campus map", "Printing", "Transport"],
    health: "Health and wellbeing",
    foot: "Tap to hide or reorder items",
  },

  // ---------- CalmCampus in the app ----------
  card: {
    title: "Your weekly wellbeing check-in",
    text: "Three questions and an optional note, less than a minute. Your answers stay on your phone.",
    start: "Start",
    later: "Later",
  },
  guide: {
    kicker: "With CalmCampus",
    intro: "A check-in of less than a minute a week, to take stock of how you are doing. This page also lists UNIL’s existing services, which you can open if you wish.",
    done: "This week’s check-in is done. The next one will be offered next week.",
    open: "Do this week’s check-in",
    services: "UNIL services",
    emergency: "In an emergency",
    emergencyLink: "UNIL emergencies",
    data: "Phone data",
    dataIntro: "Optional. Without data, your three answers are enough.",
    sleepLabel: "Use my sleep data (optional)",
    sleepDesc: "Sleep duration, read and processed only on the phone. Adds context, never changes the message.",
    how: "How it works",
    howItems: [
      "Everything is calculated on your phone. Nothing leaves the phone.",
      "Neither CalmCampus nor UNIL receives your answers or your data.",
      "Sleep only adds context and never changes the message. Your answers are what count.",
      "If you decline access to data, the three answers are enough.",
      "This demo only uses sleep. The iPhone app is designed to also read screen time and steps, only on the phone, but this is not in the current version of the app yet.",
      "Once a week at most. You can always answer “Later”.",
      "CalmCampus does not replace medical advice. It is a weekly check-in to take stock of how you are doing. UNIL’s existing services are listed on this page, and you can open them if you wish.",
    ],
  },
  link: {
    page: "UNIL page",
    badge: "EN",
    sr: "(unil.ch, in English, opens in a new tab)",
  },
  services: {
    sante: "Free and confidential nurse consultations, for physical and mental health, by appointment.",
    psy: "Psychiatrists and psychologists from the CHUV Department of Psychiatry, for UNIL students. From 1 to 4 sessions; the first consultation is free. Appointments by e-mail.",
    social: "Listening and guidance for personal, administrative or financial questions related to your studies. Free and confidential.",
    finance: "Financial aid and fee waivers for students in financial difficulty.",
    soc: "To take stock of your studies, change direction or prepare what comes next, in an individual meeting.",
  },
  emergency: {
    campus: "Emergency on campus, 24 hours a day",
    campusNote: "115 from an internal UNIL phone",
    ambulance: "Ambulance, medical emergencies",
    doctor: "Doctor on call (Vaud), non-life-threatening emergencies",
  },
  questions: {
    now: { q: "How do you feel right now?", lo: "Very bad", hi: "Very good" },
    week: { q: "And this week, overall?", lo: "Very difficult", hi: "Very good" },
    sleep: { q: "How did you sleep this week?", lo: "Very badly", hi: "Very well" },
    note: { q: "Anything to add?", hint: "Optional. To note what the questions do not cover, for example a headache or trouble getting up. Stays on your phone." },
  },
  sheet: {
    label: "Weekly wellbeing check-in",
    step: "Question {n} of 3",
    noteStep: "Optional note",
    scaleSr: "{n} of 5",
    close: "Close, later",
    back: "Back",
    next: "Next",
    skip: "Skip",
    finish: "Finish",
    example: "Example",
    sleepNote: "According to your phone, sleep {context}.",
  },
  thanks: {
    step: "Weekly check-in",
    close: "Close",
    title: "Thank you.",
    stays: "Your answers stay on your phone.",
    calm: "See you next week.",
    gentle: "A difficult week happens.",
    gentleText: "If you would like to talk about it, UNIL offers free and confidential services.",
    gentleLink: "See UNIL services",
    support: "These last few weeks seem heavier than usual.",
    supportText: "If you would like to talk about it, whenever you wish, UNIL offers free and confidential services.",
    supportLink: "See the Health and wellbeing guide",
    urgent: "If it is urgent: {n144}, or {campus} on campus.",
    noData: "Without phone data: your three answers are enough.",
  },
  announce: {
    later: "Card hidden. The check-in is still available in Health and wellbeing.",
    postponed: "Weekly check-in postponed.",
  },
};
