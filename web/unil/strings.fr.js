// CalmCampus dans UNIL Campus : tout le texte en français (la langue par défaut).
// La version anglaise est dans strings.en.js, avec les mêmes clés (test/unil.test.mjs le vérifie).
// Les noms des services, les numéros, les e-mails et les liens sont dans views.js : ils ne se traduisent pas.
const NB = " "; // espace fine insécable avant ? : ; (typographie française)

export default {
  lang: { code: "fr", html: "fr-CH", name: "Français", locale: "fr_CH" },
  meta: {
    title: "Démo non officielle : maquette de CalmCampus dans UNIL Campus",
    description: "Une démo faite par des étudiant·es : CalmCampus intégré discrètement dans UNIL Campus. Maquette, ce n’est pas l’app officielle.",
    ogDescription: "Une démo faite par des étudiant·es : CalmCampus intégré discrètement dans UNIL Campus. Les données ne quittent jamais le téléphone.",
    imageAlt: "Démo non officielle : à quoi CalmCampus pourrait ressembler dans UNIL Campus. Maquette.",
    twitterDescription: "Une démo faite par des étudiant·es : CalmCampus intégré discrètement dans UNIL Campus.",
  },

  // ---------- La page autour du téléphone ----------
  page: {
    skip: "Aller à la maquette",
    banner: { strong: `Maquette${NB}:`, text: "à quoi CalmCampus pourrait ressembler dans UNIL Campus. Ce n’est pas l’app officielle et CalmCampus n’est pas affilié à l’UNIL." },
    eyebrow: "Démo non officielle",
    title: "Un point bien-être discret, dans UNIL Campus",
    lead: `Une démo faite par des étudiant·es${NB}: CalmCampus intégré discrètement dans UNIL Campus.`,
    points: [
      { strong: "Intégré à l’app existante.", text: `Une petite carte une fois par semaine et une rubrique «${NB}Santé et bien-être${NB}». Pas d’app à télécharger en plus.` },
      { strong: "Avec l’équipe ou le prestataire d’UNIL Campus.", text: "Nous construirions le module, l’UNIL déciderait de l’intégration et validerait chaque texte." },
      { strong: "Les données ne quittent jamais le téléphone.", text: "Ni CalmCampus ni l’UNIL ne reçoivent de réponses ou de données." },
    ],
    sim: {
      title: "Simuler un étudiant",
      hint: `Choisissez un cas, puis touchez la carte dans le téléphone et répondez aux questions (pré-remplies selon le cas, modifiables). La rubrique «${NB}Santé et bien-être${NB}» est en bas de la liste de l’app.`,
      legend: "Cas simulé",
      logicTitle: "Logique du cas",
      jump: "Voir directement l’écran final",
      reset: "Recommencer",
      simulated: "Les semaines précédentes et les données de sommeil sont simulées pour la démo.",
      notes: [
        `Trois questions de 1 à 5 et une note facultative${NB}: c’est un point de départ. Les questions et le ton seraient choisis avec les psychologues de l’UNIL.`,
        "Le point de la semaine est pensé pour tout le semestre, y compris les périodes plus chargées comme les examens, avec le même ton.",
        "Dans cette démo, seul le sommeil peut être utilisé, comme contexte facultatif, et il ne change jamais le message. L’app iPhone est conçue pour lire aussi le temps d’écran et les pas, traités uniquement sur le téléphone. Ce n’est pas encore dans la version actuelle de l’app.",
      ],
    },
    stageLabel: "Maquette de téléphone : UNIL Campus avec CalmCampus",
    disclaimer: "CalmCampus est un prototype. Nous sommes des étudiant·es, pas des professionnel·les de santé. CalmCampus ne pose pas de diagnostic et ne soigne pas. Nous vous conseillons vivement de parler à un médecin ou aux services de l’UNIL.",
    offer: {
      title: "Conditions",
      conditions: "Un test gratuit avec de vrais étudiant·es, aussi longtemps que l’UNIL le souhaite. Ensuite, éventuellement, une licence au prix fixé ensemble.",
      free: "Les étudiant·es ne paient jamais. Aucune donnée vendue, pas de publicité.",
      privacyTitle: "Protection des données",
      privacy: `Les réponses et les données de sommeil restent sur le téléphone de l’étudiant·e. CalmCampus et l’UNIL ne reçoivent aucune donnée personnelle. Le module est pensé pour la loi fédérale sur la protection des données (LPD, révisée en 2023, souvent appelée nLPD)${NB}: pas de collecte, donc pas de transfert ni de traitement de notre côté.`,
      noTracking: "Cette page elle-même ne contient aucun outil de suivi ni de statistiques.",
      contactTitle: "Contact",
      booking: "Réserver un appel de 20 minutes",
    },
    footer: "Hélène David & Florian Braùn, cofondatrice et cofondateur de CalmCampus",
  },

  // ---------- Les cas simulés (la logique est dans logic.js) ----------
  cases: {
    A: {
      title: "Une semaine normale",
      sleepContext: "proche de d’habitude",
      logic: "Réponses dans la moyenne : seul l’écran de remerciement s’affiche. Pas de message, pas de lien en plus.",
    },
    B: {
      title: "Une semaine difficile",
      sleepContext: "un peu plus court que d’habitude",
      logic: "Une seule semaine plus basse : un mot rassurant et un lien discret vers les services, sans inciter à consulter.",
    },
    C: {
      title: "Plusieurs semaines difficiles",
      sleepContext: "plus court que d’habitude depuis trois semaines",
      logic: "Trois semaines plus basses d’affilée (humeur et sommeil) : un mot calme dans l’esprit du cas B, un seul lien vers le guide Santé et bien-être et une petite ligne avec les numéros d’urgence. Sans pression et sans inciter à consulter.",
    },
    D: {
      title: "Refuse l’accès aux données",
      logic: "Sommeil désactivé, aucune donnée du téléphone : tout fonctionne avec les trois réponses seules. Le message suit les mêmes règles que pour les autres cas. Les données de sommeil, quand elles sont activées, ne changent jamais le message.",
    },
  },

  // ---------- L'app hôte (UNIL Campus, contenu existant, non simulé) ----------
  host: {
    home: "Accueil",
    listLabel: "Rubriques d’UNIL Campus (contenu existant, non simulé)",
    list: ["Mon horaire", "Mes notes", "Supports de cours", "Restaurants", "Actualités", "Événements", "Campuscard", "Annuaire", "Plan du campus", "Impression", "Transports"],
    health: "Santé et bien-être",
    foot: "Toucher pour masquer ou réordonner les éléments",
  },

  // ---------- CalmCampus dans l'app ----------
  card: {
    title: "Votre point bien-être de la semaine",
    text: "Trois questions et une note facultative, moins d’une minute. Vos réponses restent sur votre téléphone.",
    start: "Commencer",
    later: "Plus tard",
  },
  guide: {
    kicker: "Avec CalmCampus",
    intro: "Un point de moins d’une minute par semaine, pour faire le point sur comment vous allez. Cette page liste aussi les services existants de l’UNIL, que vous pouvez ouvrir si vous le souhaitez.",
    done: "Point de la semaine fait. Le prochain vous sera proposé la semaine prochaine.",
    open: "Faire le point de la semaine",
    services: "Les services de l’UNIL",
    emergency: "En cas d’urgence",
    emergencyLink: "Urgences UNIL",
    data: "Données du téléphone",
    dataIntro: "Facultatif. Sans données, vos trois réponses suffisent.",
    sleepLabel: "Utiliser mes données de sommeil (facultatif)",
    sleepDesc: "Durée du sommeil, lue et traitée uniquement sur le téléphone. Ajoute du contexte, ne change jamais le message.",
    how: "Comment ça marche",
    howItems: [
      "Tout est calculé sur votre téléphone. Rien ne quitte le téléphone.",
      "Ni CalmCampus ni l’UNIL ne reçoivent vos réponses ou vos données.",
      "Le sommeil ajoute seulement du contexte et ne change jamais le message. Ce sont vos réponses qui comptent.",
      "Si vous refusez l’accès aux données, les trois réponses suffisent.",
      "Cette démo n’utilise que le sommeil. L’app iPhone est conçue pour lire aussi le temps d’écran et les pas, uniquement sur le téléphone, mais ce n’est pas encore dans la version actuelle de l’app.",
      `Une fois par semaine au plus. Vous pouvez toujours répondre «${NB}Plus tard${NB}».`,
      "CalmCampus ne remplace pas un avis médical. C’est un point hebdomadaire pour faire le point sur comment vous allez. Les services existants de l’UNIL sont listés sur cette page, et vous pouvez les ouvrir si vous le souhaitez.",
    ],
  },
  link: {
    page: "Page de l’UNIL",
    badge: "FR",
    sr: "(unil.ch, en français, s’ouvre dans un nouvel onglet)",
  },
  services: {
    sante: "Consultations infirmières gratuites et confidentielles, pour la santé physique et mentale, sur rendez-vous.",
    psy: "Psychiatres et psychologues du Département de psychiatrie du CHUV, pour les étudiant·es de l’UNIL. De 1 à 4 entretiens, la première consultation est gratuite. Rendez-vous par e-mail.",
    social: "Écoute et orientation pour les questions personnelles, administratives ou financières liées aux études. Gratuit et confidentiel.",
    finance: "Aides financières et dispenses de taxes pour les étudiant·es en difficulté financière.",
    soc: "Pour faire le point sur ses études, se réorienter ou préparer la suite, en entretien individuel.",
  },
  emergency: {
    campus: "Urgence sur le campus, 24 h/24",
    campusNote: "115 depuis un téléphone interne de l’UNIL",
    ambulance: "Ambulance, urgences médicales",
    doctor: "Médecin de garde (Vaud), urgences non vitales",
  },
  questions: {
    now: { q: `Comment vous sentez-vous maintenant${NB}?`, lo: "Très mal", hi: "Très bien" },
    week: { q: `Et cette semaine, globalement${NB}?`, lo: "Très difficile", hi: "Très bonne" },
    sleep: { q: `Comment avez-vous dormi cette semaine${NB}?`, lo: "Très mal", hi: "Très bien" },
    note: { q: `Quelque chose à ajouter${NB}?`, hint: "Facultatif. Pour noter ce que les questions ne disent pas, par exemple un mal de tête ou du mal à vous lever. Reste sur votre téléphone." },
  },
  sheet: {
    label: "Point bien-être de la semaine",
    step: "Question {n} sur 3",
    noteStep: "Note facultative",
    scaleSr: "{n} sur 5",
    close: "Fermer, plus tard",
    back: "Retour",
    next: "Suivant",
    skip: "Passer",
    finish: "Terminer",
    example: "Exemple",
    sleepNote: "Selon votre téléphone, sommeil {context}.",
  },
  thanks: {
    step: "Point de la semaine",
    close: "Fermer",
    title: "Merci.",
    stays: "Vos réponses restent sur votre téléphone.",
    calm: "À la semaine prochaine.",
    gentle: "Une semaine difficile, ça arrive.",
    gentleText: "Si vous avez envie d’en parler, l’UNIL propose des services gratuits et confidentiels.",
    gentleLink: "Voir les services de l’UNIL",
    support: "Ces dernières semaines semblent plus lourdes que d’habitude.",
    supportText: "Si vous avez envie d’en parler, quand vous le souhaitez, l’UNIL propose des services gratuits et confidentiels.",
    supportLink: "Voir le guide Santé et bien-être",
    urgent: `Si c’est urgent${NB}: {n144}, ou {campus} sur le campus.`,
    noData: `Sans données du téléphone${NB}: vos trois réponses suffisent.`,
  },
  announce: {
    later: "Carte masquée. Le point reste disponible dans Santé et bien-être.",
    postponed: "Point de la semaine reporté.",
  },
};
