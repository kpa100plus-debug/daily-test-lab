// Observation game engine: shape-based puzzles and device-local records.
import { createDailyRandom } from './game-premium.js';
export const OBSERVATION_LEVELS = Object.freeze({
  practice: { columns: 3, rows: 3, rounds: 3 },
  classic: { columns: 4, rows: 4, rounds: 5 },
  advanced: { columns: 5, rows: 5, rounds: 7 },
  daily: { columns: 4, rows: 5, rounds: 5 }
});
// Simple, unlicensed Unicode symbols distinguished by shape, not just color.
const SYMBOL_PAIRS = [
  ['↑', '↓'], ['←', '→'], ['○', '□'], ['△', '▽'],
  ['◆', '■'], ['⊕', '⊗'], ['◐', '◑'], ['◒', '◓']
];
export function observationBoard(round = 0, mode = 'classic', random = Math.random) {
  const p = OBSERVATION_LEVELS[mode] || OBSERVATION_LEVELS.classic;
  const count = p.columns * p.rows;
  const pair = SYMBOL_PAIRS[Math.floor(random() * SYMBOL_PAIRS.length) % SYMBOL_PAIRS.length];
  const reversed = Math.floor(random() * 2);
  const regular = pair[reversed], odd = pair[1-reversed];
  const target = Math.floor(random() * count) % count;
  return { round, columns: p.columns, rows: p.rows, target,
    tiles: Array.from({ length: count }, (_, i) => i === target ? odd : regular) };
}
export function createObservationChallenge(mode = 'classic', date, random = Math.random) {
  const profile = OBSERVATION_LEVELS[mode] || OBSERVATION_LEVELS.classic;
  const rng = mode === 'daily' ? createDailyRandom('observation', date) : random;
  return Array.from({ length: profile.rounds }, (_, i) => observationBoard(i, mode, rng));
}
export function scoreObservation(boards, selections, elapsed) {
  if (!Array.isArray(boards) || !boards.length || !Array.isArray(selections) ||
      selections.length !== boards.length || !Number.isFinite(elapsed) || elapsed < 0) return null;
  // Correct answers are the first criterion; a time can only compare identical accuracy.
  const correct = selections.reduce((n, index, i) => n + Number(boards[i].target === index), 0);
  return { correct, total: boards.length, elapsed: Math.round(elapsed), perfect: correct === boards.length };
}
export function betterObservation(newRecord, oldRecord) {
  if (!newRecord) return false;
  if (!oldRecord) return true;
  return newRecord.correct > oldRecord.correct ||
    (newRecord.correct === oldRecord.correct && newRecord.elapsed < oldRecord.elapsed);
}

// Observation accuracy and time are never mixed with the original numeric cloud scores.
export const OBSERVATION_KEY = 'daily-test-lab.observation-records.v1';
export function observationRecordId(mode, date) {
  return mode === 'daily' ? `daily:${date}` : mode;
}
export function readObservationRecords() {
  try {
    const records = JSON.parse(localStorage.getItem(OBSERVATION_KEY) || '{}');
    return records && typeof records === 'object' && !Array.isArray(records) ? records : {};
  } catch { return {}; }
}
export function updateObservationRecords(records, mode, date, score, now = new Date()) {
  if (!score || !OBSERVATION_LEVELS[mode]) return null;
  const key = observationRecordId(mode, date);
  const prev = records[key] || {};
  const newBest = betterObservation(score, prev.best);
  const record = { best: newBest ? score : prev.best, last: score,
    attempts: (Number(prev.attempts) || 0) + 1, updatedAt: now.toISOString() };
  const updated = { ...records, [key]: record };
  Object.keys(updated).filter(key => key.startsWith('daily:')).sort().reverse().slice(31)
    .forEach(key => delete updated[key]);
  return { record, records: updated, newBest };
}
export function saveObservationResult(mode, date, score) {
  const result = updateObservationRecords(readObservationRecords(), mode, date, score);
  let stored = false;
  try { localStorage.setItem(OBSERVATION_KEY, JSON.stringify(result.records)); stored = true; } catch {}
  // Keep shared visitor-side play counts. No remote interaction takes place.
  try {
    const key = 'daily-test-lab.play-count.v1';
    localStorage.setItem(key, JSON.stringify((Number(JSON.parse(localStorage.getItem(key) || '0')) || 0) + 1));
  } catch {}
  return { ...result, stored };
}
export function formatObservationScore(score, locale = 'ko') {
  if (!score || !Number.isFinite(score.elapsed) || !Number.isFinite(score.correct)) return '—';
  return `${score.correct}/${score.total} · ${(score.elapsed / 1000).toLocaleString(locale,{minimumFractionDigits:2,maximumFractionDigits:2})}s`;
}
