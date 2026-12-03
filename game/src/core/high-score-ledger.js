// Safe localStorage persistence for Press Hall of Fame scores and solved Twin-Seam records.

const STORAGE_KEY = 'foldline_press_ledger_v1';

const DEFAULT_HIGH_SCORES = Object.freeze([
  { label: 'MORNING #1', score: 3840, twinSeams: 9, maxStreak: 3, date: 'ARCHIVE' },
  { label: 'DAILY SEED', score: 3290, twinSeams: 8, maxStreak: 3, date: 'ARCHIVE' },
  { label: 'MORNING #4', score: 2610, twinSeams: 7, maxStreak: 3, date: 'ARCHIVE' },
]);

function readLedgerRaw() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return null;
    return parsed;
  } catch {
    return null;
  }
}

function writeLedgerRaw(data) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Sandboxed or private mode storage ignored safely.
  }
}

export function loadPressLedger() {
  const stored = readLedgerRaw();
  if (!stored) {
    return {
      highScores: DEFAULT_HIGH_SCORES.map((row) => ({ ...row })),
      solvedTwinSeams: ['CARPETED', 'FORAGED', 'BARGAINS', 'EARTHEN', 'TABLETS', 'PASSAGES', 'STARTLED', 'FEATHERS'],
      editionsCompleted: 0,
    };
  }
  return {
    highScores: Array.isArray(stored.highScores) && stored.highScores.length
      ? stored.highScores.slice(0, 6)
      : DEFAULT_HIGH_SCORES.map((row) => ({ ...row })),
    solvedTwinSeams: Array.isArray(stored.solvedTwinSeams) ? stored.solvedTwinSeams : [],
    editionsCompleted: Number(stored.editionsCompleted) || 0,
  };
}

export function recordSolvedTwinSeam(stripWord) {
  const ledger = loadPressLedger();
  const word = String(stripWord || '').toUpperCase();
  if (word && !ledger.solvedTwinSeams.includes(word)) {
    ledger.solvedTwinSeams.push(word);
    writeLedgerRaw(ledger);
  }
  return ledger;
}

export function recordCompletedEdition(entry) {
  const ledger = loadPressLedger();
  const row = {
    label: entry.label || 'MORNING EDITION',
    score: Number(entry.score) || 0,
    twinSeams: Number(entry.twinSeams) || 0,
    maxStreak: Number(entry.maxStreak) || 0,
    date: entry.date || 'TODAY',
    isCurrent: true,
  };

  const merged = ledger.highScores
    .map((r) => ({ ...r, isCurrent: false }))
    .concat([row])
    .sort((a, b) => b.score - a.score)
    .slice(0, 5);

  ledger.highScores = merged;
  ledger.editionsCompleted += 1;
  writeLedgerRaw(ledger);
  return ledger;
}
