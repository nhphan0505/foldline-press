// Renders the End-of-Edition Press Summary Sheet with all 10 strips, Your Fold vs Optimal Seam, and High Scores.

import { resolveEditionGrade } from '../core/press-constants.js';

function escapeHtml(text) {
  return String(text || '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;');
}

function buildRoundRowHtml(rec) {
  const num = String(rec.roundNumber).padStart(2, '0');
  const yourFold = rec.isTwinSeam
    ? `<strong>${escapeHtml(rec.topWord)}</strong> + [<strong>${escapeHtml(rec.tuckedWord)}</strong>] <span class="sum-twin">★×3</span>`
    : `<strong>${escapeHtml(rec.topWord)}</strong> <span class="sum-std">(×1)</span>`;

  const optText = rec.optimal
    ? rec.matchedOptimal
      ? '<span class="sum-match">✓ OPTIMAL MATCHED</span>'
      : `OPT: <strong>${escapeHtml(rec.optimal.topWord)}</strong>+[${escapeHtml(rec.optimal.tuckedWord)}]`
    : '—';

  return `
    <div class="summary-row ${rec.isTwinSeam ? 'row-twin' : 'row-std'}">
      <span class="col-num">${num}.</span>
      <span class="col-strip">${escapeHtml(rec.stripWord)}</span>
      <span class="col-yours">${yourFold}</span>
      <span class="col-opt">${optText}</span>
      <span class="col-pts">+${rec.scoring.points}</span>
    </div>
  `;
}

export function renderEditionSummarySheet(els, state) {
  const grade = resolveEditionGrade(state.score);
  els.summaryTitle.textContent = `${state.editionLabel} — EDITION COMPLETE`;
  els.summaryFinalScore.textContent = state.score.toLocaleString('en-US');
  els.summaryGradeBadge.textContent = `${grade.title} · ${state.twinSeamsFound}/${state.deck.length} TWIN-SEAMS · MAX STREAK ×${Math.max(1, state.maxStreakTier)}.0`;

  const colHead = '<div class="summary-col-head"><span>#</span><span>STRIP</span><span>YOUR FOLD</span><span>OPTIMAL SEAM</span><span class="col-pts-head">PTS</span></div>';
  const leftRows = colHead + state.history.slice(0, 5).map(buildRoundRowHtml).join('');
  const rightRows = colHead + state.history.slice(5, 10).map(buildRoundRowHtml).join('');
  els.summaryColLeft.innerHTML = leftRows;
  els.summaryColRight.innerHTML = rightRows;

  // Press Edition KPI Highlights
  const bestRound = state.history.reduce(
    (best, cur) => (!best || cur.scoring.points > best.scoring.points ? cur : best),
    null,
  );
  const optimalHits = state.history.filter((h) => h.matchedOptimal).length;
  if (els.summaryKpiRow) {
    els.summaryKpiRow.innerHTML = [
      `<div class="kpi-tile"><span class="kpi-k">TWIN-SEAM ACCURACY</span><strong class="kpi-v">${state.twinSeamsFound} / ${state.deck.length} (${Math.round((state.twinSeamsFound / Math.max(1, state.deck.length)) * 100)}%)</strong></div>`,
      `<div class="kpi-tile"><span class="kpi-k">HIGHEST SINGLE STAMP</span><strong class="kpi-v">${bestRound ? `${escapeHtml(bestRound.topWord)} + [${escapeHtml(bestRound.tuckedWord)}] (+${bestRound.scoring.points})` : '—'}</strong></div>`,
      `<div class="kpi-tile"><span class="kpi-k">OPTIMAL SEAMS MATCHED</span><strong class="kpi-v">${optimalHits} / ${state.deck.length} · ${escapeHtml(grade.seal)}</strong></div>`,
    ].join('');
  }

  const scores = (state.ledger?.highScores || []).slice(0, 3);
  els.summaryHighScores.innerHTML = scores
    .map(
      (row, idx) => `
        <div class="hs-item ${row.isCurrent ? 'hs-current' : ''}">
          <span class="hs-rank">#${idx + 1}</span>
          <span class="hs-label">${escapeHtml(row.label)}</span>
          <span class="hs-meta">${row.twinSeams}/10 SEAMS</span>
          <span class="hs-score">${Number(row.score).toLocaleString('en-US')}</span>
        </div>
      `,
    )
    .join('');
}
