// Renders the calm right sidebar's "WORDS ON THIS STRIP" shelf + "SEALS & SLIP CHECK" box.

import { getActiveCreasePair, getCurrentStripEntry } from '../core/edition-state.js';
import { computeStampScore } from '../fold/score-arithmetic.js';
import { evaluateCreaseFold } from '../fold/twin-seam-judge.js';

function escapeHtml(text) {
  return String(text || '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

function maskDots(len) {
  return Array.from({ length: Math.max(3, len) }, () => '_').join(' ');
}

export function renderLiveScoreFormulaCard(els, state) {
  if (!els.wordShelfList) return;
  const strip = getCurrentStripEntry(state);
  const solved = strip.solved;
  const totalValid = solved.totalValidCount;

  // Render Wax Seals & Last Slip box cleanly
  if (els.sealsSlipBox) {
    const sealsDots = [];
    for (let i = 0; i < state.maxWaxSeals; i++) {
      sealsDots.push(i < state.waxSeals ? '●' : '○');
    }
    const slipHtml = state.lastSlip
      ? `<div class="slip-reason"><span class="slip-x">✗ ${escapeHtml(state.lastSlip.word)}</span> — ${escapeHtml(state.lastSlip.reason)}</div>`
      : `<div class="slip-reason is-clean">Wrong folds cost 1 seal · Streak adds ×1 per tuck</div>`;
    els.sealsSlipBox.innerHTML =
      `<div class="seals-head"><span>WAX SEALS</span><span class="seals-dots">${sealsDots.join('')} ${state.waxSeals}/${state.maxWaxSeals}</span></div>` +
      slipHtml;
  }

  if (state.roundPhase === 'stamped' && state.lastStamp) {
    const s = state.lastStamp;
    const rows = [];

    rows.push(
      `<div class="shelf-row is-stamped ${s.isTwinSeam ? 'is-twin' : ''}">` +
        `<span class="shelf-word">${s.isTwinSeam ? '★' : '✓'} ${escapeHtml(s.topWord)}${s.isTwinSeam ? ` + ${escapeHtml(s.tuckedWord)}` : ''}</span>` +
        `<span class="shelf-pts">+${s.scoring.points} ✓</span>` +
      `</div>`,
    );

    const shownAlts = s.alternatives.slice(0, 3);
    for (const alt of shownAlts) {
      const label = alt.isTwinSeam
        ? `★ ${escapeHtml(alt.word)} + ${escapeHtml(alt.tucked)}`
        : `✓ ${escapeHtml(alt.word)}`;
      const pts = alt.base * (alt.mult || 1);
      rows.push(
        `<div class="shelf-row">` +
          `<span class="shelf-word">${label}</span>` +
          `<span class="shelf-pts">+${pts}</span>` +
        `</div>`,
      );
    }

    const remaining = Math.max(0, totalValid - (1 + shownAlts.length));
    els.wordShelfList.innerHTML = rows.join('');
    els.wordShelfFooter.textContent = remaining > 0
      ? `${remaining} more ${remaining === 1 ? 'word' : 'words'} hiding`
      : `All ${totalValid} words revealed`;
    return;
  }

  const rows = [];
  const pair = getActiveCreasePair(state);
  if (pair) {
    const verdict = evaluateCreaseFold(strip.word, pair.leftCrease, pair.rightCrease);
    if (verdict.canStamp) {
      const sc = computeStampScore(verdict, state.twinStreak);
      rows.push(
        `<div class="shelf-row is-ready ${verdict.isTwinSeam ? 'is-twin' : ''}">` +
          `<span class="shelf-word">${verdict.isTwinSeam ? '★' : '✓'} ${escapeHtml(verdict.topWord)}${verdict.isTwinSeam ? ` + ${escapeHtml(verdict.tuckedWord)}` : ''}</span>` +
          `<span class="shelf-pts">+${sc.points}</span>` +
        `</div>`,
      );
    }
  }

  const slotBudget = Math.max(1, 3 - rows.length);
  const sampleTwins = solved.twinSeams.slice(0, Math.min(2, slotBudget));
  for (const t of sampleTwins) {
    rows.push(
      `<div class="shelf-row is-hidden">` +
        `<span class="shelf-word">★ ${maskDots(t.topWord.length)} + [${maskDots(t.tuckedWord.length)}]</span>` +
        `<span class="shelf-pts">×${t.seamMultiplier} bonus</span>` +
      `</div>`,
    );
  }

  const stdNeeded = Math.max(0, slotBudget - sampleTwins.length);
  for (const st of solved.standardFolds.slice(0, stdNeeded)) {
    rows.push(
      `<div class="shelf-row is-hidden">` +
        `<span class="shelf-word">· ${maskDots(st.topWord.length)}</span>` +
        `<span class="shelf-pts">×1 word</span>` +
      `</div>`,
    );
  }

  els.wordShelfList.innerHTML = rows.join('');
  els.wordShelfFooter.textContent = `${totalValid} valid ${totalValid === 1 ? 'fold' : 'folds'} hiding on ${strip.word}`;
}
