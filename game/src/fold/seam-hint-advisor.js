// Gentle pressman's hint advisor that nudges toward a Twin-Seam without auto-solving the strip.

export function buildSeamHint(stripEntry, previousLevel = 0) {
  const optimal = stripEntry?.solved?.optimalTwinSeam;
  if (!optimal) {
    return {
      level: 1,
      text: 'Look for a clean standard fold that joins a 4-letter outer word.',
      highlightCrease: null,
    };
  }

  if (previousLevel < 1) {
    return {
      level: 1,
      text: `HINT 1/2: Try tucking a ${optimal.tuckedWord.length}-letter word beginning with "${optimal.tuckedWord[0]}…" starting at Crease [${optimal.leftCrease}].`,
      highlightCrease: optimal.leftCrease,
    };
  }

  return {
    level: 2,
    text: `HINT 2/2: Pin Crease [${optimal.leftCrease}] & Crease [${optimal.rightCrease}] to join "${optimal.leftWing}…" + "…${optimal.rightWing}" (${optimal.topWord.length} letters).`,
    highlightCrease: optimal.rightCrease,
  };
}
