// Gentle hint advisor that nudges toward a ×3 bonus fold without auto-solving the strip.

export function buildSeamHint(stripEntry, previousLevel = 0) {
  const optimal = stripEntry?.solved?.optimalTwinSeam;
  if (!optimal) {
    return {
      level: 1,
      text: 'HINT: Try joining outer letters into a common 4-letter word.',
      highlightCrease: null,
    };
  }

  const mult = optimal.tuckedWord.length >= 4 ? 4 : 3;
  const tag = mult === 4 ? '×4 Grand Tuck' : '×3 Twin-Fold';

  if (previousLevel < 1) {
    return {
      level: 1,
      text: `HINT: Tuck a ${optimal.tuckedWord.length}-letter word starting with "${optimal.tuckedWord[0]}…" at crease [${optimal.leftCrease}] for ${tag}!`,
      highlightCrease: optimal.leftCrease,
    };
  }

  return {
    level: 2,
    text: `HINT: Fold creases [${optimal.leftCrease}] & [${optimal.rightCrease}] to join "${optimal.leftWing}" + "${optimal.rightWing}" for ${tag}!`,
    highlightCrease: optimal.rightCrease,
  };
}
