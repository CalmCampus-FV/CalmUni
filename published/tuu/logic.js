// TUU-concept: van antwoorden en telefoongegevens naar "Uw week". Geen DOM, geen opslag.

/** "yes" | "no" | "low" | "mid" | "high", of null als de vraag is overgeslagen. */
export function bucket(question, answer) {
  if (question.type === "yesno") return answer === "yes" || answer === "no" ? answer : null;
  if (!Number.isInteger(answer) || answer < 1 || answer > 5) return null;
  return answer <= 2 ? "low" : answer === 3 ? "mid" : "high";
}

/**
 * lead: "none" | "light" | "mixed" | "heavy", alleen op basis van de antwoorden.
 * Telefoongegevens voegen zinnen toe, maar veranderen de openingszin niet.
 */
export function weekSummary(questions, answers, phoneData, sources) {
  const given = questions.map((q) => ({ q, b: bucket(q, answers[q.id]) })).filter((x) => x.b);
  const heavy = given.filter(({ q, b }) => b === q.heavy).length;
  const mid = given.filter(({ b }) => b === "mid").length;
  const lead = !given.length ? "none" : heavy === given.length ? "heavy" : heavy + mid === 0 ? "light" : "mixed";
  return {
    lead,
    answers: given.map(({ q, b }) => q.week[b]),
    phone: phoneData.filter((p) => sources[p.id]).map((p) => p.week),
  };
}
