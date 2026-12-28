// Accept precisely one bounded, decimal score. The imported challenge is never
// a gameplay record, verified ranking, or arbitrary forwarding parameter.
export function readSharedChallenge(search) {
  const values = new URLSearchParams(search).getAll('challenge');
  if (values.length !== 1 || !/^\d{1,10}$/.test(values[0])) return null;
  const amount = Number(values[0]);
  return Number.isSafeInteger(amount) && amount >= 0 && amount <= 1e9 ? amount : null;
}

export function arcadeChallengeUrl(gameId, currentUrl) {
  if (!/^game-(00[1-9]|0[1-9][0-9]|100)$/.test(gameId)) throw new Error('Invalid game ID');
  const current = new URL(currentUrl);
  const result = new URL('/arcade/' + gameId + '/', current.origin);
  const score = readSharedChallenge(current.search);
  if (score !== null) result.searchParams.set('challenge', String(score));
  return result.href;
}
