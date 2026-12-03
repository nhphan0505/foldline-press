// Renders a single high-contrast anatomical Twin-Seam diagram card for the Pressman's Almanac.

import { sumWordWeight } from '../dictionary/letter-press-weights.js';

function escapeHtml(text) {
  return String(text || '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;');
}

export function buildAnatomicalSeamCardHtml(item, solvedSet) {
  const left = item.word.slice(0, item.leftCrease);
  const tucked = item.word.slice(item.leftCrease, item.rightCrease);
  const right = item.word.slice(item.rightCrease);
  const topBase = sumWordWeight(item.topWord);
  const isSolved = solvedSet.has(item.word);

  return `
    <article class="anatomy-card ${isSolved ? 'is-solved' : ''}">
      <div class="anatomy-head">
        <span class="anatomy-orig">${escapeHtml(item.word)}</span>
        <span class="anatomy-tag">${isSolved ? '✓ SOLVED' : escapeHtml(item.tag)}</span>
      </div>
      <div class="anatomy-strip">
        <span class="seg-wing">${escapeHtml(left)}</span>
        <span class="seg-bar">|</span>
        <span class="seg-tuck">${escapeHtml(tucked)}</span>
        <span class="seg-bar">|</span>
        <span class="seg-wing">${escapeHtml(right)}</span>
      </div>
      <div class="anatomy-result">
        <span class="res-top">TOP: <strong>${escapeHtml(item.topWord)}</strong> (${topBase})</span>
        <span class="res-plus">+</span>
        <span class="res-tuck">TUCK: <strong>${escapeHtml(item.tuckedWord)}</strong> ×3</span>
      </div>
    </article>
  `;
}
