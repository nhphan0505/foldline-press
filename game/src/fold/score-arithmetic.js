// Score arithmetic for FOLDLINE's 3 fold tiers: ×1 Outer Word, ×3 Twin-Fold (3-let tuck), ×4 Grand Tuck (4+ let tuck).

import { MAX_STREAK_TIER, STANDARD_SEAM_MULTIPLIER } from '../core/press-constants.js';
import { formatWordWeightBreakdown, sumWordWeight } from '../dictionary/letter-press-weights.js';

export function resolveStreakTier(streakCount) {
  if (streakCount <= 0) return 1;
  return Math.min(MAX_STREAK_TIER, streakCount);
}

export function resolveFoldTier(verdict) {
  if (!verdict?.isTwinSeam) {
    return { mult: STANDARD_SEAM_MULTIPLIER, label: 'OUTER FOLD' };
  }
  if ((verdict.tuckedWord?.length || 0) >= 4) {
    return { mult: 4, label: 'GRAND TUCK' };
  }
  return { mult: 3, label: 'TWIN-FOLD' };
}

export function computeStampScore(verdict, currentTwinStreak) {
  const topBase = sumWordWeight(verdict.topWord);
  const isTwinSeam = Boolean(verdict.isTwinSeam);
  const tier = resolveFoldTier(verdict);
  const seamMultiplier = tier.mult;

  const nextStreakCount = isTwinSeam ? currentTwinStreak + 1 : 0;
  const streakTier = isTwinSeam ? resolveStreakTier(nextStreakCount) : 1;
  const streakMultiplier = streakTier;
  const points = Math.round(topBase * seamMultiplier * streakMultiplier);

  const formulaText = isTwinSeam
    ? `+${points} = ${verdict.topWord} (${topBase}) × ${seamMultiplier} ${tier.label} × ${streakTier} STREAK`
    : `+${points} = ${verdict.topWord} (${topBase}) × 1 OUTER FOLD`;

  return {
    topWord: verdict.topWord,
    tuckedWord: verdict.tuckedWord,
    topBase,
    topWeightDetail: formatWordWeightBreakdown(verdict.topWord),
    isTwinSeam,
    foldTierLabel: tier.label,
    seamMultiplier,
    nextStreakCount,
    streakTier,
    streakMultiplier,
    points,
    formulaText,
  };
}
