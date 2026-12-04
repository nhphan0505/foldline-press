// 12 Named Broadsheet Volumes + Daily Seed Edition.

import { getDailyEditionSeed, hashSeedLabel } from './seeded-prng.js';

export const TOTAL_PRESS_VOLUMES = 12;

const VOLUME_NAMES = [
  'PARLOR FOLIO',
  'HARBOR DISPATCH',
  'QUARRY LEDGER',
  'BOOKBINDER DESK',
  'LANTERN GAZETTE',
  'FOUNDRY PROOF',
  'RAILWAY CHRONICLE',
  'ORCHARD ALMANAC',
  'COMPASS SHEET',
  'VELVET BROADSIDE',
  'BELFRY EDITION',
  'GRAND ARCHIVE',
];

export const EDITION_MODES = Object.freeze({
  MORNING: 'morning',
  DAILY: 'daily',
});

export function createEditionSpec(mode, runCounter = 1) {
  if (mode === EDITION_MODES.DAILY) {
    const daily = getDailyEditionSeed(new Date());
    return {
      mode: EDITION_MODES.DAILY,
      volumeIndex: 1,
      totalVolumes: TOTAL_PRESS_VOLUMES,
      label: `DAILY EDITION · ${daily.tag}`,
      shortLabel: 'DAILY SEED',
      seed: daily.seed,
      useSignatureFirst: false,
    };
  }

  const issueNo = Math.max(1, Number(runCounter) || 1);
  const volIdx = ((issueNo - 1) % TOTAL_PRESS_VOLUMES) + 1;
  const volTitle = VOLUME_NAMES[volIdx - 1];
  return {
    mode: EDITION_MODES.MORNING,
    volumeIndex: volIdx,
    totalVolumes: TOTAL_PRESS_VOLUMES,
    label: `VOL. ${volIdx}: ${volTitle}`,
    shortLabel: `VOL ${volIdx}/${TOTAL_PRESS_VOLUMES}`,
    seed: hashSeedLabel(`MORNING-ISSUE-${issueNo}`),
    useSignatureFirst: issueNo === 1,
  };
}
