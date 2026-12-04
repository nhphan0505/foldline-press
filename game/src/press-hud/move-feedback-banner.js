// Renders the single clean unboxed Feedback & Score Line directly below the Hero Paper Stage.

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

export function renderMoveFeedbackBanner(els, state) {
  const strip = getCurrentStripEntry(state);
  const line = els.feedbackCard;
  line.classList.remove('tone-twin', 'tone-valid', 'tone-invalid', 'tone-neutral');

  if (state.roundPhase === 'stamped' && state.lastStamp) {
    const s = state.lastStamp;
    const sc = s.scoring;
    line.classList.add(s.isTwinSeam ? 'tone-twin' : 'tone-valid');

    if (s.isTwinSeam) {
      els.feedbackHeadline.innerHTML = `<span class="fb-check">✓</span> ${escapeHtml(s.topWord)} + ${escapeHtml(s.tuckedWord)} &nbsp;·&nbsp; <span class="fb-pts">+${sc.points} PTS</span> <span class="fb-math">(${sc.topBase} LETTERS × ${sc.seamMultiplier} ${sc.foldTierLabel} × ${sc.streakTier} STREAK)</span>`;
    } else {
      els.feedbackHeadline.innerHTML = `<span class="fb-check">✓</span> ${escapeHtml(s.topWord)} &nbsp;·&nbsp; <span class="fb-pts">+${sc.points} PTS</span> <span class="fb-math">(${sc.topBase} LETTERS × 1 OUTER FOLD)</span>`;
    }

    els.feedbackDetail.textContent = !s.matchedOptimal && s.optimal
      ? `Best Twin-Fold on ${s.stripWord}: ${s.optimal.topWord} + [${s.optimal.tuckedWord}] (creases ${s.optimal.leftCrease} & ${s.optimal.rightCrease})`
      : '';

    const isLast = state.roundIndex + 1 >= state.deck.length;
    els.primaryActionBtn.disabled = false;
    els.primaryActionBtn.classList.remove('btn-muted');
    els.primaryActionBtn.classList.add('btn-vermilion');
    els.primaryActionBtn.textContent = isLast
      ? '[ENTER] FINISH EDITION →'
      : '[ENTER] NEXT STRIP →';

    els.unfoldBtn.disabled = true;
    els.hintBtn.disabled = true;
    return;
  }

  // Selecting / Live Preview phase
  const pair = getActiveCreasePair(state);
  if (!pair) {
    line.classList.add('tone-neutral');
    els.feedbackHeadline.textContent = state.pinnedCrease !== null
      ? `Crease [${state.pinnedCrease}] pinned — pick a second crease [1–${strip.word.length - 1}] to preview your fold`
      : `Pick two creases on "${strip.word}" to fold middle letters underneath`;

    els.feedbackDetail.textContent = state.hintReveal ? state.hintReveal.text : '';

    els.primaryActionBtn.disabled = true;
    els.primaryActionBtn.classList.add('btn-muted');
    els.primaryActionBtn.classList.remove('btn-vermilion');
    els.primaryActionBtn.textContent = '[ENTER] PICK 2 CREASES';
    els.unfoldBtn.disabled = state.pinnedCrease === null;
    els.hintBtn.disabled = false;
    return;
  }

  const verdict = evaluateCreaseFold(strip.word, pair.leftCrease, pair.rightCrease);
  if (verdict.isTwinSeam) {
    const sc = computeStampScore(verdict, state.twinStreak);
    line.classList.add('tone-twin');
    els.feedbackHeadline.innerHTML = `<span class="fb-check">${escapeHtml(verdict.topWord)} ✓</span> + TUCKED "${escapeHtml(verdict.tuckedWord)}" <span class="fb-pts">★ ×${sc.seamMultiplier} READY! &nbsp;+${sc.points} PTS</span>`;
    els.feedbackDetail.textContent = state.hintReveal
      ? state.hintReveal.text
      : `(${sc.topBase} letters × ${sc.seamMultiplier} ${sc.foldTierLabel.toLowerCase()} × ${sc.streakTier} streak — press Enter to stamp)`;
  } else if (verdict.canStamp) {
    const sc = computeStampScore(verdict, state.twinStreak);
    line.classList.add('tone-valid');
    els.feedbackHeadline.innerHTML = `<span class="fb-check">✓ "${escapeHtml(verdict.topWord)}" IS A WORD</span> &nbsp;·&nbsp; <span class="fb-pts">+${sc.points} PTS</span> <span class="fb-math">(×1 standard fold)</span>`;
    els.feedbackDetail.textContent = state.hintReveal
      ? state.hintReveal.text
      : `Tucked "${verdict.tuckedWord}" is not a 3+ word — tuck a real word for ×3 bonus!`;
  } else {
    line.classList.add('tone-invalid');
    els.feedbackHeadline.textContent = verdict.headline;
    els.feedbackDetail.textContent = state.hintReveal ? state.hintReveal.text : verdict.detail;
  }

  const stampScore = verdict.canStamp ? computeStampScore(verdict, state.twinStreak).points : 0;
  els.primaryActionBtn.disabled = !verdict.canStamp;
  els.primaryActionBtn.classList.toggle('btn-muted', !verdict.canStamp);
  els.primaryActionBtn.classList.toggle('btn-vermilion', verdict.canStamp);
  els.primaryActionBtn.textContent = verdict.isTwinSeam
    ? `[ENTER] STAMP +${stampScore} →`
    : verdict.canStamp
      ? `[ENTER] STAMP +${stampScore}`
      : '[ENTER] NOT A WORD';

  els.unfoldBtn.disabled = false;
  els.hintBtn.disabled = false;
}
