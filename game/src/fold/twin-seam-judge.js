// Evaluates any crease selection on a broadsheet strip and builds crisp, plain-English feedback.

import { MIN_WORD_LENGTH } from '../core/press-constants.js';
import { isValidEnglishWord } from '../dictionary/curated-english-lexicon.js';
import { sumWordWeight } from '../dictionary/letter-press-weights.js';
import { splitBroadsheetStrip } from './fold-slicer.js';

function suggestShiftHint(stripWord, leftCrease, rightCrease) {
  const len = stripWord.length;
  const candidates = [
    { l: leftCrease, r: rightCrease - 1, dir: 'SLIDE RIGHT CREASE 1 STEP LEFT' },
    { l: leftCrease, r: rightCrease + 1, dir: 'SLIDE RIGHT CREASE 1 STEP RIGHT' },
    { l: leftCrease - 1, r: rightCrease, dir: 'SLIDE LEFT CREASE 1 STEP LEFT' },
    { l: leftCrease + 1, r: rightCrease, dir: 'SLIDE LEFT CREASE 1 STEP RIGHT' },
  ];
  for (const c of candidates) {
    if (c.l < 1 || c.r >= len || c.l >= c.r) continue;
    const s = splitBroadsheetStrip(stripWord, c.l, c.r);
    if (s && s.topWord.length >= MIN_WORD_LENGTH && isValidEnglishWord(s.topWord)) {
      return c.dir;
    }
  }
  return 'SLIDE ONE CREASE TO JOIN A REAL WORD';
}

export function evaluateCreaseFold(stripWord, creaseA, creaseB) {
  const slice = splitBroadsheetStrip(stripWord, creaseA, creaseB);
  if (!slice) {
    return {
      status: 'incomplete',
      canStamp: false,
      isTwinSeam: false,
      headline: 'PICK 2 CREASES TO FOLD MIDDLE LETTERS UNDER',
      detail: 'Click or drag two numbered creases (or press 1–9) to join outer letters.',
    };
  }

  const topValid = slice.topWord.length >= MIN_WORD_LENGTH && isValidEnglishWord(slice.topWord);
  const tuckedValid = slice.tuckedWord.length >= MIN_WORD_LENGTH && isValidEnglishWord(slice.tuckedWord);
  const topBase = sumWordWeight(slice.topWord);

  if (slice.topWord.length < MIN_WORD_LENGTH) {
    return {
      ...slice,
      topBase,
      topValid: false,
      tuckedValid,
      status: 'too_short',
      canStamp: false,
      isTwinSeam: false,
      shortSlip: 'Outer word needs 3+ letters',
      headline: `✗ "${slice.topWord}" IS TOO SHORT — NEED 3+ OUTER LETTERS`,
      detail: 'Move one crease inward so at least 3 outer letters remain on top.',
    };
  }

  if (!topValid) {
    const nudge = suggestShiftHint(slice.stripWord, slice.leftCrease, slice.rightCrease);
    return {
      ...slice,
      topBase,
      topValid: false,
      tuckedValid,
      status: 'invalid_word',
      canStamp: false,
      isTwinSeam: false,
      shortSlip: `Not a word — ${nudge.toLowerCase()}`,
      headline: `✗ "${slice.topWord}" IS NOT A WORD — ${nudge}`,
      detail: tuckedValid
        ? `Tucked "${slice.tuckedWord}" spells a word, but outer "${slice.topWord}" is not in the dictionary.`
        : `"${slice.leftWing}" + "${slice.rightWing}" = "${slice.topWord}" is not in the dictionary.`,
    };
  }

  if (tuckedValid) {
    const mult = slice.tuckedWord.length >= 4 ? 4 : 3;
    const tag = mult === 4 ? 'GRAND TUCK' : 'TWIN-FOLD';
    return {
      ...slice,
      topBase,
      topValid: true,
      tuckedValid: true,
      seamMultiplier: mult,
      status: 'twin_seam',
      canStamp: true,
      isTwinSeam: true,
      headline: `${slice.topWord} ✓ + TUCKED "${slice.tuckedWord}" ★ ×${mult} ${tag} READY!`,
      detail: `Two words in one fold! Press Enter to stamp "${slice.topWord}" + "${slice.tuckedWord}".`,
    };
  }

  return {
    ...slice,
    topBase,
    topValid: true,
    tuckedValid: false,
    status: 'standard_valid',
    canStamp: true,
    isTwinSeam: false,
    headline: `✓ "${slice.topWord}" IS A WORD  ·  +${topBase} PTS (×1)`,
    detail: `Tucked "${slice.tuckedWord}" is not a 3+ word — tuck a real word for ×3 bonus!`,
  };
}
