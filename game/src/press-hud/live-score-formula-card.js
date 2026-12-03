// Renders the explicit Live Math Breakdown Card and 10-Strip Morning Edition progress ledger.

import { getActiveCreasePair, getCurrentStripEntry } from '../core/edition-state.js';
import { evaluateCreaseFold } from '../fold/twin-seam-judge.js';
import { computeStampScore, resolveStreakTier } from '../fold/score-arithmetic.js';

function escapeHtml(text) {
  return String(text || '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

export function renderLiveScoreFormulaCard(els, state) {
  let scoring = null;
  let isLivePreview = false;

  if (state.roundPhase === 'stamped' && state.lastStamp) {
    scoring = state.lastStamp.scoring;
  } else {
    const pair = getActiveCreasePair(state);
    if (pair) {
      const strip = getCurrentStripEntry(state);
      const verdict = evaluateCreaseFold(strip.word, pair.leftCrease, pair.rightCrease);
      if (verdict.canStamp) {
        scoring = computeStampScore(verdict, state.twinStreak);
        isLivePreview = true;
      }
    }
  }

  if (scoring) {
    els.formulaKicker.textContent = isLivePreview
      ? 'LIVE SCORE FORMULA (READY TO STAMP)'
      : 'STAMPED ARITHMETIC PROOF';
    els.formulaEquation.textContent = scoring.formulaText;
    els.formulaChips.innerHTML = [
      `<span class="math-chip" title="${escapeHtml(scoring.topWeightDetail)}">BASE: <strong>${escapeHtml(scoring.topWord)} = ${scoring.topBase}</strong></span>`,
      `<span class="math-chip ${scoring.isTwinSeam ? 'chip-twin' : ''}">SEAM: <strong>${
        scoring.isTwinSeam ? `"${escapeHtml(scoring.tuckedWord)}" ×3` : 'STANDARD ×1'
      }</strong></span>`,
      `<span class="math-chip">STREAK: <strong>×${scoring.streakMultiplier.toFixed(1)}</strong></span>`,
    ].join('');
  } else {
    const nextTier = resolveStreakTier(state.twinStreak + 1);
    els.formulaKicker.textContent = 'SCORING FORMULA (TRANSPARENT PRESS MATH)';
    els.formulaEquation.textContent = `POINTS = TOP LETTER SUM × TWIN-SEAM (×3) × STREAK ${nextTier} (×${nextTier.toFixed(1)})`;
    els.formulaChips.innerHTML = [
      `<span class="math-chip">VOWELS: <strong>8</strong></span>`,
      `<span class="math-chip">D L N S T: <strong>10</strong></span>`,
      `<span class="math-chip">B C F G H M P R: <strong>12</strong></span>`,
      `<span class="math-chip">K V W Y: <strong>16</strong></span>`,
      `<span class="math-chip">J Q X Z: <strong>20</strong></span>`,
    ].join('');
  }

  // 10-Strip Morning Edition progress cells
  const cells = [];
  for (let i = 0; i < state.deck.length; i++) {
    const rec = state.history[i];
    const isCurrent = i === state.roundIndex && state.roundPhase !== 'complete';
    if (rec) {
      cells.push(
        `<div class="ledger-slot is-done ${rec.isTwinSeam ? 'is-twin' : ''}" title="${escapeHtml(rec.stripWord)} → ${escapeHtml(rec.topWord)}">+${rec.scoring.points}<span>${rec.isTwinSeam ? '★×3' : '✓×1'}</span></div>`,
      );
    } else if (isCurrent) {
      cells.push(`<div class="ledger-slot is-current">#${i + 1}<span>NOW</span></div>`);
    } else {
      cells.push(`<div class="ledger-slot">#${i + 1}<span>·</span></div>`);
    }
  }
  els.editionLedgerRow.innerHTML = cells.join('');
}
