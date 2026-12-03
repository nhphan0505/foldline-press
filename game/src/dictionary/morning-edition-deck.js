// Builds balanced 10-strip Morning Editions & Daily Seed Editions from the verified strip bank.

import { TWIN_SEAM_STRIP_BANK } from './twin-seam-strip-bank.js';
import { enumerateAllValidFolds } from './strip-fold-solver.js';
import { createSeededRng } from '../core/seeded-prng.js';

export const MORNING_EDITION_ONE_WORDS = Object.freeze([
  'OUTLETS',
  'TABLETS',
  'BRACELETS',
  'SHOWBOATS',
  'FEATHERS',
  'CHECKMATES',
  'CARPETED',
  'BARGAINS',
  'PLAYMATES',
  'FRAMEWORKS',
]);

const BANK_BY_WORD = new Map(TWIN_SEAM_STRIP_BANK.map((entry) => [entry.word, entry]));

export function getVerifiedStripBank() {
  return TWIN_SEAM_STRIP_BANK.filter((entry) => {
    const solved = enumerateAllValidFolds(entry.word);
    return solved.twinSeams.length > 0;
  });
}

export function buildMorningEditionDeck(seedNumber, editionLength = 10, useSignatureFirst = false) {
  if (useSignatureFirst && editionLength === 10) {
    return MORNING_EDITION_ONE_WORDS.map((w, idx) => {
      const meta = BANK_BY_WORD.get(w) || { word: w, tier: 2, note: 'Broadsheet press strip' };
      return {
        index: idx,
        word: meta.word,
        tier: meta.tier,
        note: meta.note,
        solved: enumerateAllValidFolds(meta.word),
      };
    });
  }

  const verified = getVerifiedStripBank();
  const tierOne = verified.filter((e) => e.tier === 1);
  const tierTwo = verified.filter((e) => e.tier === 2);
  const rng = createSeededRng(seedNumber);

  const shuffle = (arr) => {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      const tmp = copy[i];
      copy[i] = copy[j];
      copy[j] = tmp;
    }
    return copy;
  };

  const easyPool = shuffle(tierOne);
  const cleverPool = shuffle(tierTwo);
  const picked = [];
  const used = new Set();

  const pull = (pool, count) => {
    for (const item of pool) {
      if (picked.length >= editionLength || count <= 0) break;
      if (used.has(item.word)) continue;
      used.add(item.word);
      picked.push(item);
      count--;
    }
  };

  pull(easyPool, Math.min(3, editionLength));
  pull(cleverPool, editionLength - picked.length);
  pull(easyPool, editionLength - picked.length);

  return picked.map((meta, idx) => ({
    index: idx,
    word: meta.word,
    tier: meta.tier,
    note: meta.note,
    solved: enumerateAllValidFolds(meta.word),
  }));
}
