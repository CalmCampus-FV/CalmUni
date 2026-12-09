// CalmCampus dans UNIL Campus : la logique de la démo, sans DOM (testée par test/unil.test.mjs).
//
// Règle : le message dépend des réponses de l'étudiant·e (humeur maintenant, semaine,
// sommeil) et des semaines précédentes. Les données de sommeil du téléphone, si
// l'étudiant·e les autorise, ajoutent seulement du contexte : elles ne changent jamais
// le message. Sans elles, les trois réponses suffisent. Le nombre de pas et le temps
// d'écran ne sont pas utilisés.

/** Une semaine est « plus difficile » quand la moyenne des réponses données est de 2,5 ou moins (échelle 1 à 5). */
export const LOW_WEEK = 2.5;

/** Moyenne des réponses données (les questions passées ne comptent pas). Null si aucune réponse. */
export function weekScore(answers) {
  const vals = ["now", "week", "sleep"].map((k) => answers?.[k]).filter((v) => Number.isInteger(v) && v >= 1 && v <= 5);
  if (!vals.length) return null;
  return vals.reduce((a, b) => a + b, 0) / vals.length;
}

export const isLowWeek = (answers) => {
  const s = weekScore(answers);
  return s !== null && s <= LOW_WEEK;
};

/**
 * "calm"     : semaine ordinaire, juste le merci.
 * "gentle"   : une semaine plus difficile, un mot doux et un lien léger vers les services.
 * "support"  : cette semaine et au moins les deux précédentes plus difficiles :
 *              un mot calme, un seul lien vers le guide Santé et bien-être et la
 *              petite ligne des numéros d'urgence. Pas de liste de services ici.
 */
export function outcome(answers, previousWeeks = []) {
  if (!isLowWeek(answers)) return "calm";
  let lowRun = 0;
  for (const w of [...previousWeeks].reverse()) { if (w.low) lowRun++; else break; }
  return lowRun >= 2 ? "support" : "gentle";
}

/** Les cas simulés. Les réponses sont pré-remplies ; la personne qui teste peut les changer.
 *  Le titre, l'explication et le contexte de sommeil de chaque cas sont dans strings.fr.js / strings.en.js (cases). */
export const CASES = {
  A: { answers: { now: 4, week: 4, sleep: 4, note: "" }, previous: [{ low: false }, { low: false }], data: { sleep: true } },
  B: { answers: { now: 2, week: 2, sleep: 3, note: "" }, previous: [{ low: false }, { low: false }], data: { sleep: true } },
  C: { answers: { now: 2, week: 2, sleep: 2, note: "" }, previous: [{ low: true }, { low: true }], data: { sleep: true } },
  D: { answers: { now: 4, week: 3, sleep: 4, note: "" }, previous: [{ low: false }, { low: false }], data: { sleep: false } },
};
