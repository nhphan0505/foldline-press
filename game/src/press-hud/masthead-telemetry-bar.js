// Updates the top broadsheet masthead counters (Edition Strip X/10, Score, Streak, Action buttons).

import { resolveStreakTier } from '../fold/score-arithmetic.js';

export function renderMastheadTelemetry(els, state) {
  const roundNum = Math.min(state.roundIndex + 1, state.deck.length);
  const totalRounds = state.deck.length;

  els.editionStat.textContent = `EDITION ${roundNum}/${totalRounds}`;
  els.scoreStat.textContent = `SCORE ${state.score.toLocaleString('en-US')}`;

  const streakTier = state.twinStreak > 0 ? resolveStreakTier(state.twinStreak) : 1;
  const streakLabel = state.twinStreak > 0
    ? `STREAK ×${streakTier}`
    : 'STREAK ×1';
  els.streakStat.textContent = streakLabel;
  els.streakStat.classList.toggle('is-hot', state.twinStreak >= 2);
  els.streakStat.classList.toggle('is-max', streakTier >= 3 && state.twinStreak >= 3);

  els.almanacBtn.classList.toggle('is-active', state.activeScreen === 'almanac');
  els.almanacBtn.textContent = state.activeScreen === 'almanac' ? '[TAB] BACK TO DESK' : '[TAB] LEXICON';
  els.muteBtn.textContent = state.muted ? '[M] SOUND OFF' : '[M] SOUND ON';
}
