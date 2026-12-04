// Renders the big "ONE FOLD · TWO WORDS" Visual Guide & Lexicon Proof screen (×3 Twin-Fold & ×4 Grand Tuck).

import { TOTAL_PRESS_VOLUMES } from '../core/edition-modes.js';
import { getLexiconWordCount, isValidEnglishWord, searchLexiconWords } from '../dictionary/curated-english-lexicon.js';
import { ALMANAC_FEATURED_ANATOMY, TWIN_SEAM_STRIP_BANK } from '../dictionary/twin-seam-strip-bank.js';
import { sumWordWeight } from '../dictionary/letter-press-weights.js';
import { buildAnatomicalSeamCardHtml } from './anatomical-seam-card.js';

function escapeHtml(text) {
  return String(text || '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;');
}

const GUIDE_SHOWCASE_ROWS = [
  ALMANAC_FEATURED_ANATOMY[0], // CAR | [PET] | ED -> CARED + PET x3
  ALMANAC_FEATURED_ANATOMY[2], // BAR | [GAIN] | S -> BARS + GAIN x4
  ALMANAC_FEATURED_ANATOMY[1], // FOR | [AGE] | D  -> FORD + AGE x3
];

export function renderLexiconAlmanacScreen(els, state) {
  const wordCount = getLexiconWordCount();
  const stripCount = TWIN_SEAM_STRIP_BANK.length;
  const solvedSet = new Set(state.ledger?.solvedTwinSeams || []);

  els.almanacStatsPill.textContent = `${TOTAL_PRESS_VOLUMES} VOLUMES · ${stripCount} STRIPS · ${wordCount.toLocaleString('en-US')} WORDS`;

  els.almanacGrid.innerHTML = GUIDE_SHOWCASE_ROWS.map((item) =>
    buildAnatomicalSeamCardHtml(item, solvedSet),
  ).join('');

  const query = String(state.almanacQuery || '').trim().toUpperCase();
  if (!query) {
    els.almanacSearchStatus.innerHTML =
      'PAYOFF TIERS: <strong>×1 OUTER WORD</strong> · <strong>×3 TWIN-FOLD (3-LET)</strong> · <strong>×4 GRAND TUCK (4+ LET)</strong> · <strong>STREAK ×1–×3</strong>';
  } else {
    const exact = isValidEnglishWord(query);
    const matches = searchLexiconWords(query, 6);
    const matchText = matches.length ? matches.join(' · ') : 'NO MATCHES';
    els.almanacSearchStatus.innerHTML = exact
      ? `<span class="lookup-ok">✓ "${escapeHtml(query)}" VALID (${sumWordWeight(query)} PTS)</span> · ${escapeHtml(matchText)}`
      : `<span class="lookup-miss">✗ "${escapeHtml(query)}" NOT IN DICTIONARY</span> · NEAREST: ${escapeHtml(matchText)}`;
  }
}
