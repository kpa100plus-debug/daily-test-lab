export function calculateTestOutcome(test, answers) {
  if (!Array.isArray(test?.results) || !test.results.length) {
    throw new Error('Test result definitions are missing.');
  }

  const scores = Object.fromEntries(test.results.map((result) => [result.id, 0]));
  for (const answer of answers || []) {
    for (const [resultId, value] of Object.entries(answer?.scores || {})) {
      if (resultId in scores) scores[resultId] += Number(value) || 0;
    }
  }

  const ranked = test.results.map(result => ({ id: result.id, score: scores[result.id] }))
    .sort((a, b) => b.score - a.score || a.id.localeCompare(b.id));
  const tied = ranked.filter(entry => entry.score === ranked[0].score).map(entry => entry.id);
  let eligible = tied.slice();
  // Resolve equal totals with the most recent answer that actually distinguishes the tied types.
  // The interface also reports the tie rather than presenting this choice as a certain diagnosis.
  for (const answer of [...(answers || [])].reverse()) {
    if (eligible.length <= 1) break;
    const latest = eligible.map(id => ({ id, score: Number(answer?.scores?.[id]) || 0 }));
    const max = Math.max(...latest.map(x => x.score));
    eligible = latest.filter(x => x.score === max).map(x => x.id);
  }
  const result = test.results.find(x => x.id === eligible[0]) || test.results[0];
  const secondary = ranked.find(x => x.id !== result.id);
  return {
    result, ranked, tied,
    mixed: !!secondary && (tied.length > 1 || ranked[0].score - secondary.score <= 2),
    secondaryId: secondary?.id || null
  };
}

export function calculateTestResult(test, answers) {
  return calculateTestOutcome(test, answers).result;
}
