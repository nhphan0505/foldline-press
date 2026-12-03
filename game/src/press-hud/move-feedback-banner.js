// Renders readable live crease feedback, invalid-word nudges, and post-stamp "ALSO ON THIS STRIP" reveals.

import { getActiveCreasePair, getCurrentStripEntry } from '../core/edition-state.js';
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
  const card = els.feedbackCard;
  card.classList.remove('tone-twin', 'tone-valid', 'tone-invalid', 'tone-neutral');

  if (state.roundPhase === 'stamped' && state.lastStamp) {
    const s = state.lastStamp;
    card.classList.add(s.isTwinSeam ? 'tone-twin' : 'tone-valid');

    els.feedbackKicker.textContent = s.isTwinSeam
      ? `STRIP ${s.roundNumber}/${state.deck.length} · TWIN-SEAM ×3 STAMPED!`
      : `STRIP ${s.roundNumber}/${state.deck.length} · STANDARD STAMP`;

    els.feedbackHeadline.textContent = s.isTwinSeam
      ? `TOP: "${s.topWord}" ✓ VALID · TUCKED: "${s.tuckedWord}" ★ TWIN-SEAM ×3!`
      : `TOP: "${s.topWord}" ✓ VALID · TUCKED: "${s.tuckedWord}" (STANDARD ×1)`;

    const altHtml = s.alternatives.length
      ? s.alternatives
          .map(
            (a) =>
              `<span class="alt-pill ${a.isTwinSeam ? 'alt-twin' : ''}">${escapeHtml(a.word)}${
                a.isTwinSeam ? ` +[${escapeHtml(a.tucked)}]★` : ''
              }</span>`,
          )
          .join('')
      : '<span class="alt-pill">NO OTHER VALID FOLDS ON THIS STRIP</span>';

    const optNote =
      !s.matchedOptimal && s.optimal
        ? `<div class="opt-callout">OPTIMAL TWIN-SEAM: <strong>${escapeHtml(s.optimal.topWord)}</strong> + [<strong>${escapeHtml(s.optimal.tuckedWord)}</strong>] (${s.optimal.topBase} BASE ×3)</div>`
        : '<div class="opt-callout is-matched">★ OPTIMAL TWIN-SEAM MATCHED ON THIS STRIP!</div>';

    const seamAnatomy = `<div class="seam-mini-bar"><span>FOLD PROOF:</span> <strong>${escapeHtml(s.leftWing)}</strong> · <span class="mini-tuck">[${escapeHtml(s.tuckedWord)}]</span> · <strong>${escapeHtml(s.rightWing)}</strong> → <strong>${escapeHtml(s.topWord)}</strong> + <strong>${escapeHtml(s.tuckedWord)}</strong></div>`;

    els.feedbackDetail.innerHTML = `${seamAnatomy}<div class="also-strip"><span class="also-label">ALSO ON THIS STRIP:</span>${altHtml}</div>${optNote}`;

    const isLast = state.roundIndex + 1 >= state.deck.length;
    els.primaryActionBtn.disabled = false;
    els.primaryActionBtn.classList.remove('btn-muted');
    els.primaryActionBtn.classList.add('btn-vermilion');
    els.primaryActionBtn.textContent = isLast
      ? '[ENTER] FINISH EDITION →'
      : `[ENTER] NEXT STRIP (${state.roundIndex + 2}/${state.deck.length}) →`;

    els.unfoldBtn.disabled = true;
    els.hintBtn.disabled = true;
    return;
  }

  // Selecting phase
  const pair = getActiveCreasePair(state);
  if (!pair) {
    card.classList.add('tone-neutral');
    els.feedbackKicker.textContent = state.pinnedCrease !== null
      ? `CREASE [${state.pinnedCrease}] PINNED · PICK 2ND CREASE`
      : `LIVE FOLD FEEDBACK · STRIP ${state.roundIndex + 1}/${state.deck.length}`;
    els.feedbackHeadline.textContent = state.pinnedCrease !== null
      ? `PINNED AFTER "${strip.word.slice(0, state.pinnedCrease)}" — HOVER OR PRESS [1–${strip.word.length - 1}]`
      : `SELECT 2 CREASES ON "${strip.word}" TO PINCH A WORD`;

    els.feedbackDetail.innerHTML = state.hintReveal
      ? `<div class="hint-strip">${escapeHtml(state.hintReveal.text)}</div>`
      : `<div class="guide-strip">Tip: Fold a 3+ letter word underneath while joining outer wings into a real word for <strong>TWIN-SEAM ×3</strong>.</div>`;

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
    card.classList.add('tone-twin');
    els.feedbackKicker.textContent = pair.isPreviewOnly
      ? `LIVE HOVER PREVIEW · CREASE [${pair.leftCrease}] + HOVER [${pair.rightCrease}]`
      : `CREASES [${pair.leftCrease}] & [${pair.rightCrease}] LOCKED · TWIN-SEAM READY`;
  } else if (verdict.canStamp) {
    card.classList.add('tone-valid');
    els.feedbackKicker.textContent = `LIVE FOLD PREVIEW · CREASES [${pair.leftCrease}] & [${pair.rightCrease}]`;
  } else {
    card.classList.add('tone-invalid');
    els.feedbackKicker.textContent = `LEXICON CHECK · CREASES [${pair.leftCrease}] & [${pair.rightCrease}]`;
  }

  els.feedbackHeadline.textContent = verdict.headline;
  const previewMini = `<div class="seam-mini-bar"><span>CREASES [${pair.leftCrease}] &amp; [${pair.rightCrease}]:</span> <strong>${escapeHtml(verdict.leftWing)}</strong> · <span class="mini-tuck">[${escapeHtml(verdict.tuckedWord)}]</span> · <strong>${escapeHtml(verdict.rightWing)}</strong> → TOP <strong>${escapeHtml(verdict.topWord)}</strong></div>`;
  els.feedbackDetail.innerHTML = state.hintReveal
    ? `${previewMini}<div class="guide-strip">${escapeHtml(verdict.detail)}</div><div class="hint-strip">${escapeHtml(state.hintReveal.text)}</div>`
    : `${previewMini}<div class="guide-strip">${escapeHtml(verdict.detail)}</div>`;

  els.primaryActionBtn.disabled = !verdict.canStamp;
  els.primaryActionBtn.classList.toggle('btn-muted', !verdict.canStamp);
  els.primaryActionBtn.classList.toggle('btn-vermilion', verdict.canStamp);
  els.primaryActionBtn.textContent = verdict.isTwinSeam
    ? `[ENTER] STAMP TWIN-SEAM "${verdict.topWord}"`
    : verdict.canStamp
      ? `[ENTER] STAMP "${verdict.topWord}" (×1)`
      : '[ENTER] INVALID WORD';

  els.unfoldBtn.disabled = false;
  els.hintBtn.disabled = false;
}
