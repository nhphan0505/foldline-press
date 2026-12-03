// Evaluates any crease selection on a broadsheet strip and builds readable move feedback.

import { MIN_WORD_LENGTH } from '../core/press-constants.js';
import { isValidEnglishWord } from '../dictionary/curated-english-lexicon.js';
import { sumWordWeight } from '../dictionary/letter-press-weights.js';
import { splitBroadsheetStrip } from './fold-slicer.js';

function suggestShiftHint(stripWord, leftCrease, rightCrease) {
  const len = stripWord.length;
  const candidates = [
    { l: leftCrease, r: rightCrease - 1, dir: 'LEFT ← (RIGHT CREASE)' },
    { l: leftCrease, r: rightCrease + 1, dir: 'RIGHT → (RIGHT CREASE)' },
    { l: leftCrease - 1, r: rightCrease, dir: 'LEFT ← (LEFT CREASE)' },
    { l: leftCrease + 1, r: rightCrease, dir: 'RIGHT → (LEFT CREASE)' },
  ];
  for (const c of candidates) {
    if (c.l < 1 || c.r >= len || c.l >= c.r) continue;
    const s = splitBroadsheetStrip(stripWord, c.l, c.r);
    if (s && s.topWord.length >= MIN_WORD_LENGTH && isValidEnglishWord(s.topWord)) {
      return `TRY SHIFTING ${c.dir}`;
    }
  }
  return 'TRY MOVING ONE CREASE TO JOIN A REAL 3+ LETTER WORD';
}

export function evaluateCreaseFold(stripWord, creaseA, creaseB) {
  const slice = splitBroadsheetStrip(stripWord, creaseA, creaseB);
  if (!slice) {
    return {
      status: 'incomplete',
      canStamp: false,
      isTwinSeam: false,
      headline: 'PICK 2 CREASES TO FOLD THE MIDDLE UNDERNEATH',
      detail: 'Click any two numbered creases (or press 1–9) to pinch outer letters flush together.',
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
      headline: `"${slice.topWord}" IS TOO SHORT (MIN 3 LETTERS)`,
      detail: 'Widen the outer wings so the joined Top Word has at least 3 letters.',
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
      headline: `"${slice.topWord}" NOT IN LEXICON — ${nudge}`,
      detail: tuckedValid
        ? `Tucked "${slice.tuckedWord}" IS a real word, but the joined Top Word "${slice.topWord}" is not.`
        : `Joined "${slice.leftWing}" + "${slice.rightWing}" = "${slice.topWord}" is not a curated English word.`,
    };
  }

  if (tuckedValid) {
    return {
      ...slice,
      topBase,
      topValid: true,
      tuckedValid: true,
      status: 'twin_seam',
      canStamp: true,
      isTwinSeam: true,
      headline: `TOP: "${slice.topWord}" ✓ VALID (${topBase}) · TUCKED: "${slice.tuckedWord}" ★ TWIN-SEAM ×3 READY!`,
      detail: `Pinching creases [${slice.leftCrease}] & [${slice.rightCrease}] forms two real words at once — press ENTER or STAMP to score ×3!`,
    };
  }

  const tuckedReason =
    slice.tuckedWord.length < MIN_WORD_LENGTH
      ? `"${slice.tuckedWord}" is under 3 letters`
      : `"${slice.tuckedWord}" is not a standalone word`;

  return {
    ...slice,
    topBase,
    topValid: true,
    tuckedValid: false,
    status: 'standard_valid',
    canStamp: true,
    isTwinSeam: false,
    headline: `TOP: "${slice.topWord}" ✓ VALID (${topBase}) · STANDARD FOLD ×1 (TUCKED: "${slice.tuckedWord}")`,
    detail: `Valid stamp, but ${tuckedReason} — hunt a 3+ letter tucked word to keep your Twin-Seam ×3 streak!`,
  };
}
