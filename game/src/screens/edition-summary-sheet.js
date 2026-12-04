// Renders the bold End-of-Edition Victory Card with 10-Strip Run Trail, 3 Stat Badges, Top-3 Scores & Volume CTA.

import { TOTAL_PRESS_VOLUMES } from '../core/edition-modes.js';
import { resolveEditionGrade } from '../core/press-constants.js';
import { getLexiconWordCount } from '../dictionary/curated-english-lexicon.js';
import { TWIN_SEAM_STRIP_BANK } from '../dictionary/twin-seam-strip-bank.js';

function escapeHtml(text) {
  return String(text || '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;');
}

export function renderEditionSummarySheet(els, state) {
  const grade = resolveEditionGrade(state.score);
  const totalStrips = Math.max(1, state.deck.length);
  const solvedCount = state.history.length;

  els.summaryTitle.textContent = `${state.editionLabel} COMPLETE · ${solvedCount}/${totalStrips} STRIPS · ${state.twinSeamsFound} BONUS TUCKS ★`;
  els.summaryFinalScore.textContent = `${state.score.toLocaleString('en-US')} PTS`;
  els.summaryGradeBadge.textContent = grade.title;

  if (els.summaryRunTrail) {
    els.summaryRunTrail.textContent = state.history
      .map((h) => (h.isTwinSeam ? `${h.topWord}+${h.tuckedWord}` : h.topWord))
      .join('  ·  ');
  }

  const bestRound = state.history.reduce(
    (best, cur) => (!best || cur.scoring.points > best.scoring.points ? cur : best),
    null,
  );
  const bestFoldLabel = bestRound
    ? `${escapeHtml(bestRound.topWord)} + [${escapeHtml(bestRound.tuckedWord)}] +${bestRound.scoring.points}`
    : '—';

  const bestStreakCount = Math.max(1, state.maxTwinStreak || state.twinSeamsFound || 1);

  els.summaryKpiRow.innerHTML = [
    `<div class="victory-stat-card">` +
      `<span class="vstat-label">BEST FOLD</span>` +
      `<strong class="vstat-value is-accent">${bestFoldLabel}</strong>` +
    `</div>`,
    `<div class="victory-stat-card">` +
      `<span class="vstat-label">BEST STREAK</span>` +
      `<strong class="vstat-value">×${Math.max(1, state.maxStreakTier)} (${bestStreakCount} CHAIN)</strong>` +
    `</div>`,
    `<div class="victory-stat-card">` +
      `<span class="vstat-label">WAX SEALS KEPT</span>` +
      `<strong class="vstat-value is-emerald">${state.waxSeals}/${state.maxWaxSeals} SEALS · 100%</strong>` +
    `</div>`,
  ].join('');

  if (els.victoryCorpusStats) {
    els.victoryCorpusStats.textContent = `${TOTAL_PRESS_VOLUMES} VOLUMES · ${TWIN_SEAM_STRIP_BANK.length} STRIPS · ${getLexiconWordCount().toLocaleString('en-US')} WORDS`;
  }

  const scores = (state.ledger?.highScores || []).slice(0, 3);
  els.summaryHighScores.innerHTML = scores
    .map(
      (row, idx) => `
        <div class="hs-row ${row.isCurrent ? 'hs-current' : ''}">
          <span class="hs-rank">#${idx + 1}</span>
          <span class="hs-name">${escapeHtml(row.label)}</span>
          <span class="hs-pts">${Number(row.score).toLocaleString('en-US')} PTS</span>
        </div>
      `,
    )
    .join('');
}
