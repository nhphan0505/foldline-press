// Renders the Pressman's Lexicon & Twin-Seam Almanac screen with live dictionary stats and 8 anatomical cards.

import { getLexiconWordCount, isValidEnglishWord, searchLexiconWords } from '../dictionary/curated-english-lexicon.js';
import { ALMANAC_FEATURED_ANATOMY, TWIN_SEAM_STRIP_BANK } from '../dictionary/twin-seam-strip-bank.js';
import { WEIGHT_TIER_LEGEND, sumWordWeight } from '../dictionary/letter-press-weights.js';
import { buildAnatomicalSeamCardHtml } from './anatomical-seam-card.js';

function escapeHtml(text) {
  return String(text || '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;');
}

export function renderLexiconAlmanacScreen(els, state) {
  const wordCount = getLexiconWordCount();
  const stripCount = TWIN_SEAM_STRIP_BANK.length;
  const solvedSet = new Set(state.ledger?.solvedTwinSeams || []);

  els.almanacStatsPill.textContent = `${stripCount} VERIFIED TWIN-SEAM STRIPS · ${wordCount.toLocaleString('en-US')} CURATED WORDS`;

  els.almanacGrid.innerHTML = ALMANAC_FEATURED_ANATOMY.map((item) =>
    buildAnatomicalSeamCardHtml(item, solvedSet),
  ).join('');

  // Live lexicon search / word check output
  const query = String(state.almanacQuery || '').trim().toUpperCase();
  if (!query) {
    els.almanacSearchStatus.innerHTML =
      'TYPE ANY 3–10 LETTER WORD ABOVE TO TEST THE CURATED PRESS LEXICON · EXAMPLE: <strong>CARED (50)</strong>, <strong>PET (30)</strong>, <strong>BARS (42)</strong>, <strong>GAIN (38)</strong>';
  } else {
    const exact = isValidEnglishWord(query);
    const matches = searchLexiconWords(query, 8);
    const matchText = matches.length ? matches.join(' · ') : 'NO PREFIX MATCHES';
    els.almanacSearchStatus.innerHTML = exact
      ? `<span class="lookup-ok">✓ "${escapeHtml(query)}" IS IN LEXICON (${sumWordWeight(query)} BASE PTS)</span> · MATCHES: ${escapeHtml(matchText)}`
      : `<span class="lookup-miss">✗ "${escapeHtml(query)}" NOT IN LEXICON</span> · NEAREST: ${escapeHtml(matchText)}`;
  }

  els.almanacWeightKey.innerHTML = WEIGHT_TIER_LEGEND.map(
    (t) => `<span class="weight-pill"><strong>${t.pts} PTS:</strong> ${t.letters}</span>`,
  ).join('');
}
