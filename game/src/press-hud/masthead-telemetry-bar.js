// Updates the minimal top masthead: STRIP 7 OF 10 (●●●●●●●○○○) · SCORE 2,940 · STREAK ×3 · clean buttons.

import { resolveStreakTier } from '../fold/score-arithmetic.js';

export function renderMastheadTelemetry(els, state) {
  const roundNum = Math.min(state.roundIndex + 1, state.deck.length);
  const totalRounds = state.deck.length;

  els.editionStat.textContent = `${state.modeShortLabel} · STRIP ${roundNum}/${totalRounds}`;

  // Tactile ●●●●●●●○○○ strip progress dots
  const dots = [];
  for (let i = 0; i < totalRounds; i++) {
    const done = Boolean(state.history[i]);
    const current = i === state.roundIndex && state.roundPhase !== 'complete';
    dots.push(done ? '●' : current ? '◉' : '○');
  }
  if (els.editionDots) {
    els.editionDots.textContent = dots.join('');
  }

  els.scoreStat.textContent = `SCORE ${state.score.toLocaleString('en-US')}`;

  const streakTier = state.twinStreak > 0 ? resolveStreakTier(state.twinStreak) : 1;
  els.streakStat.textContent = `STREAK ×${streakTier}`;
  els.streakStat.classList.toggle('is-hot', state.twinStreak >= 2);
  els.streakStat.classList.toggle('is-max', streakTier >= 3 && state.twinStreak >= 3);

  const isGuide = state.activeScreen === 'almanac';
  if (els.guideBtn) {
    els.guideBtn.classList.toggle('is-active', isGuide && state.guideTab === 'guide');
  }
  els.almanacBtn.classList.toggle('is-active', isGuide && state.guideTab !== 'guide');
  els.muteBtn.textContent = state.muted ? '[M] ✕' : '[M] ♪';
}
