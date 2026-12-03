// Pure broadsheet strip slicer producing Left Wing, Tucked Pleat, Right Wing, and joined Top Word.

export function splitBroadsheetStrip(stripWord, creaseA, creaseB) {
  const word = String(stripWord || '').toUpperCase();
  const len = word.length;
  const a = Number(creaseA);
  const b = Number(creaseB);

  if (!Number.isInteger(a) || !Number.isInteger(b) || a === b) return null;
  const leftCrease = Math.min(a, b);
  const rightCrease = Math.max(a, b);
  if (leftCrease < 1 || rightCrease >= len) return null;

  const leftWing = word.slice(0, leftCrease);
  const tuckedWord = word.slice(leftCrease, rightCrease);
  const rightWing = word.slice(rightCrease);
  const topWord = leftWing + rightWing;

  return {
    stripWord: word,
    leftCrease,
    rightCrease,
    leftWing,
    tuckedWord,
    rightWing,
    topWord,
    tuckedSpan: rightCrease - leftCrease,
  };
}

export function formatSegmentedStrip(slice) {
  if (!slice) return '';
  const left = slice.leftWing.split('').join('·');
  const mid = slice.tuckedWord.split('').join('·');
  const right = slice.rightWing.split('').join('·');
  return `${left}  |  ${mid}  |  ${right}`;
}
