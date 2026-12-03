// Focused edition modes: Morning 10-Strip Edition and Daily Seed Edition.

import { getDailyEditionSeed, hashSeedLabel } from './seeded-prng.js';

export const EDITION_MODES = Object.freeze({
  MORNING: 'morning',
  DAILY: 'daily',
});

export function createEditionSpec(mode, runCounter = 1) {
  if (mode === EDITION_MODES.DAILY) {
    const daily = getDailyEditionSeed(new Date());
    return {
      mode: EDITION_MODES.DAILY,
      label: `DAILY EDITION · ${daily.tag}`,
      shortLabel: 'DAILY SEED',
      seed: daily.seed,
      useSignatureFirst: false,
    };
  }

  const issueNo = Math.max(1, Number(runCounter) || 1);
  return {
    mode: EDITION_MODES.MORNING,
    label: `MORNING EDITION #${issueNo}`,
    shortLabel: 'MORNING 10-STRIP',
    seed: hashSeedLabel(`MORNING-ISSUE-${issueNo}`),
    useSignatureFirst: issueNo === 1,
  };
}
