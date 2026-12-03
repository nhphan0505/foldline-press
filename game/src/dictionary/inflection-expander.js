// Conservative morphological expansion for curated everyday English stems.
// Only generates standard 3-to-10-letter uppercase English words with zero abbreviations.

const VOWELS = new Set(['A', 'E', 'I', 'O', 'U']);

function isCleanLength(word) {
  return word.length >= 3 && word.length <= 10 && /^[A-Z]+$/.test(word);
}

function addIfValid(target, word) {
  if (isCleanLength(word)) target.add(word);
}

function endsWithSibilant(word) {
  return (
    word.endsWith('S') ||
    word.endsWith('X') ||
    word.endsWith('Z') ||
    word.endsWith('CH') ||
    word.endsWith('SH')
  );
}

function endsWithConsonantY(word) {
  return word.length >= 2 && word.endsWith('Y') && !VOWELS.has(word[word.length - 2]);
}

export function splitWordBlock(block) {
  return block
    .trim()
    .split(/\s+/)
    .map((w) => w.trim().toUpperCase())
    .filter((w) => isCleanLength(w));
}

export function expandPluralNouns(target, words) {
  for (const w of words) {
    addIfValid(target, w);
    if (endsWithConsonantY(w)) {
      addIfValid(target, `${w.slice(0, -1)}IES`);
    } else if (endsWithSibilant(w)) {
      addIfValid(target, `${w}ES`);
    } else {
      addIfValid(target, `${w}S`);
    }
  }
}

export function expandRegularVerbs(target, words) {
  for (const w of words) {
    addIfValid(target, w);
    if (endsWithConsonantY(w)) {
      const stem = w.slice(0, -1);
      addIfValid(target, `${stem}IES`);
      addIfValid(target, `${stem}IED`);
      addIfValid(target, `${w}ING`);
    } else if (w.endsWith('E')) {
      const stem = w.slice(0, -1);
      addIfValid(target, `${w}S`);
      addIfValid(target, `${w}D`);
      if (!w.endsWith('EE') && !w.endsWith('YE') && !w.endsWith('OE')) {
        addIfValid(target, `${stem}ING`);
      } else {
        addIfValid(target, `${w}ING`);
      }
    } else if (endsWithSibilant(w)) {
      addIfValid(target, `${w}ES`);
      addIfValid(target, `${w}ED`);
      addIfValid(target, `${w}ING`);
    } else {
      addIfValid(target, `${w}S`);
      addIfValid(target, `${w}ED`);
      addIfValid(target, `${w}ING`);
    }
  }
}

export function expandDoublingVerbs(target, words) {
  for (const w of words) {
    const last = w[w.length - 1];
    addIfValid(target, w);
    addIfValid(target, `${w}S`);
    addIfValid(target, `${w}${last}ED`);
    addIfValid(target, `${w}${last}ING`);
  }
}

export function expandGradableAdjectives(target, words) {
  for (const w of words) {
    addIfValid(target, w);
    if (endsWithConsonantY(w)) {
      const stem = w.slice(0, -1);
      addIfValid(target, `${stem}IER`);
      addIfValid(target, `${stem}IEST`);
      addIfValid(target, `${stem}ILY`);
    } else if (w.endsWith('E')) {
      addIfValid(target, `${w}R`);
      addIfValid(target, `${w}ST`);
      if (!w.endsWith('LE')) addIfValid(target, `${w}LY`);
    } else {
      addIfValid(target, `${w}ER`);
      addIfValid(target, `${w}EST`);
      addIfValid(target, `${w}LY`);
    }
  }
}
