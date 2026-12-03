// Transparent Rubric-on-Glass score arithmetic for standard folds and Twin-Seam x3 stamps.

import {
  MAX_STREAK_TIER,
  STANDARD_SEAM_MULTIPLIER,
  TWIN_SEAM_MULTIPLIER,
} from '../core/press-constants.js';
import { formatWordWeightBreakdown, sumWordWeight } from '../dictionary/letter-press-weights.js';

export function resolveStreakTier(streakCount) {
  if (streakCount <= 0) return 1;
  return Math.min(MAX_STREAK_TIER, streakCount);
}

export function computeStampScore(verdict, currentTwinStreak) {
  const topBase = sumWordWeight(verdict.topWord);
  const isTwinSeam = Boolean(verdict.isTwinSeam);
  const seamMultiplier = isTwinSeam ? TWIN_SEAM_MULTIPLIER : STANDARD_SEAM_MULTIPLIER;

  const nextStreakCount = isTwinSeam ? currentTwinStreak + 1 : 0;
  const streakTier = isTwinSeam ? resolveStreakTier(nextStreakCount) : 1;
  const streakMultiplier = streakTier;
  const points = Math.round(topBase * seamMultiplier * streakMultiplier);

  const formulaText = isTwinSeam
    ? `STAMP +${points} = ${verdict.topWord} (${topBase}) × TWIN-SEAM "${verdict.tuckedWord}" (×${seamMultiplier}) × STREAK ${streakTier} (×${streakMultiplier.toFixed(1)})`
    : `STAMP +${points} = ${verdict.topWord} (${topBase}) × STANDARD FOLD (×1) × BASE (×1.0)`;

  return {
    topWord: verdict.topWord,
    tuckedWord: verdict.tuckedWord,
    topBase,
    topWeightDetail: formatWordWeightBreakdown(verdict.topWord),
    isTwinSeam,
    seamMultiplier,
    nextStreakCount,
    streakTier,
    streakMultiplier,
    points,
    formulaText,
  };
}
