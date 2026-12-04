// Exhaustive crease-pair fold solver for hints, post-stamp strip proofs, and optimal Twin-Seam audits.

import { isValidEnglishWord } from './curated-english-lexicon.js';
import { sumWordWeight } from './letter-press-weights.js';

export function sliceStripAtCreases(stripWord, leftCrease, rightCrease) {
  const word = String(stripWord || '').toUpperCase();
  const i = Math.min(leftCrease, rightCrease);
  const j = Math.max(leftCrease, rightCrease);
  const leftWing = word.slice(0, i);
  const tuckedWord = word.slice(i, j);
  const rightWing = word.slice(j);
  const topWord = leftWing + rightWing;
  return {
    stripWord: word,
    leftCrease: i,
    rightCrease: j,
    leftWing,
    tuckedWord,
    rightWing,
    topWord,
  };
}

export function enumerateAllValidFolds(stripWord) {
  const word = String(stripWord || '').toUpperCase();
  const len = word.length;
  const twinSeams = [];
  const standardFolds = [];
  const seenTopStandard = new Set();

  for (let i = 1; i <= len - 2; i++) {
    for (let j = i + 1; j <= len - 1; j++) {
      const slice = sliceStripAtCreases(word, i, j);
      if (slice.topWord.length < 3 || slice.topWord === word) continue;
      if (!isValidEnglishWord(slice.topWord)) continue;

      const topBase = sumWordWeight(slice.topWord);
      const tuckedValid = slice.tuckedWord.length >= 3 && isValidEnglishWord(slice.tuckedWord);
      const seamMultiplier = tuckedValid ? (slice.tuckedWord.length >= 4 ? 4 : 3) : 1;
      const entry = {
        ...slice,
        topBase,
        tuckedValid,
        seamMultiplier,
        baseScore: topBase * seamMultiplier,
      };

      if (tuckedValid) {
        twinSeams.push(entry);
      } else if (!seenTopStandard.has(slice.topWord)) {
        seenTopStandard.add(slice.topWord);
        standardFolds.push(entry);
      }
    }
  }

  twinSeams.sort((a, b) => b.baseScore - a.baseScore || b.topWord.length - a.topWord.length || a.leftCrease - b.leftCrease);
  standardFolds.sort((a, b) => b.topBase - a.topBase || b.topWord.length - a.topWord.length || a.topWord.localeCompare(b.topWord));

  return {
    stripWord: word,
    twinSeams,
    standardFolds,
    optimalTwinSeam: twinSeams[0] || null,
    totalValidCount: twinSeams.length + standardFolds.length,
  };
}

export function listAlternativeStripWords(stripWord, excludeTopWord, limit = 6) {
  const solved = enumerateAllValidFolds(stripWord);
  const exclude = String(excludeTopWord || '').toUpperCase();
  const picks = [];
  const seen = new Set([exclude]);

  for (const ts of solved.twinSeams) {
    if (seen.has(ts.topWord)) continue;
    seen.add(ts.topWord);
    picks.push({ word: ts.topWord, tucked: ts.tuckedWord, isTwinSeam: true, mult: ts.seamMultiplier, base: ts.topBase });
    if (picks.length >= limit) return picks;
  }

  for (const st of solved.standardFolds) {
    if (seen.has(st.topWord)) continue;
    seen.add(st.topWord);
    picks.push({ word: st.topWord, tucked: st.tuckedWord, isTwinSeam: false, mult: 1, base: st.topBase });
    if (picks.length >= limit) return picks;
  }

  return picks;
}
