// Woodblock letterpress weights printed on every tile of the FOLDLINE broadsheet strip.

export const LETTER_PRESS_WEIGHTS = Object.freeze({
  A: 8,  E: 8,  I: 8,  O: 8,  U: 8,
  D: 10, L: 10, N: 10, S: 10, T: 10,
  B: 12, C: 12, F: 12, G: 12, H: 12, M: 12, P: 12, R: 12,
  K: 16, V: 16, W: 16, Y: 16,
  J: 20, Q: 20, X: 20, Z: 20,
});

export const WEIGHT_TIER_LEGEND = Object.freeze([
  { label: 'VOWELS', letters: 'A E I O U', pts: 8 },
  { label: 'LIGHT', letters: 'D L N S T', pts: 10 },
  { label: 'PRESS', letters: 'B C F G H M P R', pts: 12 },
  { label: 'HEAVY', letters: 'K V W Y', pts: 16 },
  { label: 'RARE', letters: 'J Q X Z', pts: 20 },
]);

export function getLetterWeight(letter) {
  const ch = String(letter || '').toUpperCase();
  return LETTER_PRESS_WEIGHTS[ch] ?? 10;
}

export function sumWordWeight(word) {
  const clean = String(word || '').toUpperCase();
  let total = 0;
  for (let i = 0; i < clean.length; i++) {
    total += getLetterWeight(clean[i]);
  }
  return total;
}

export function formatWordWeightBreakdown(word) {
  const clean = String(word || '').toUpperCase();
  const parts = [];
  for (let i = 0; i < clean.length; i++) {
    const ch = clean[i];
    parts.push(`${ch}(${getLetterWeight(ch)})`);
  }
  return `${parts.join('+')} = ${sumWordWeight(clean)}`;
}
