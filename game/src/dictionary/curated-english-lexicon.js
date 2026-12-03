// Embedded curated English lexicon (~6,400+ everyday words, 3-10 letters, zero abbreviations).

import {
  VOLUME_ONE_NOUNS,
  VOLUME_ONE_VERBS,
  VOLUME_ONE_DOUBLING_VERBS,
  VOLUME_ONE_ADJECTIVES,
  VOLUME_ONE_STANDALONE,
} from './curated-english-roots-a-l.js';
import {
  VOLUME_TWO_NOUNS,
  VOLUME_TWO_VERBS,
  VOLUME_TWO_STANDALONE,
} from './curated-english-roots-m-z.js';
import {
  splitWordBlock,
  expandPluralNouns,
  expandRegularVerbs,
  expandDoublingVerbs,
  expandGradableAdjectives,
} from './inflection-expander.js';

const EXCLUDED_TERMS = new Set([
  'GENTL', 'PIMP', 'RAPE', 'PISS', 'PUSSY', 'SHIT', 'SLUT', 'TWAT', 'WANK',
  'PORN', 'COCK', 'SPIC', 'SEMEN', 'HORNY', 'FECAL', 'BOOBY', 'GONAD', 'HYMEN',
  'ENEMA', 'SISSY', 'HUSSY', 'FANNY', 'PROSTITUTE', 'PIMPS', 'RAPED', 'RAPES',
  'RAPING', 'RAPER', 'PISSED', 'PISSES', 'PISSING', 'PIMPED', 'PIMPING',
  'MOLDY', 'VULN', 'TIZZ', 'WUSS', 'YIDS', 'GHEE',
]);

function buildCuratedLexiconSet() {
  const words = new Set();
  expandPluralNouns(words, splitWordBlock(VOLUME_ONE_NOUNS));
  expandRegularVerbs(words, splitWordBlock(VOLUME_ONE_VERBS));
  expandDoublingVerbs(words, splitWordBlock(VOLUME_ONE_DOUBLING_VERBS));
  expandGradableAdjectives(words, splitWordBlock(VOLUME_ONE_ADJECTIVES));
  for (const w of splitWordBlock(VOLUME_ONE_STANDALONE)) words.add(w);

  expandPluralNouns(words, splitWordBlock(VOLUME_TWO_NOUNS));
  expandRegularVerbs(words, splitWordBlock(VOLUME_TWO_VERBS));
  for (const w of splitWordBlock(VOLUME_TWO_STANDALONE)) words.add(w);

  for (const bad of EXCLUDED_TERMS) words.delete(bad);
  return words;
}

const LEXICON_SET = buildCuratedLexiconSet();
const SORTED_LEXICON = Array.from(LEXICON_SET).sort();

export function isValidEnglishWord(candidate) {
  if (!candidate) return false;
  const clean = String(candidate).trim().toUpperCase();
  return clean.length >= 3 && LEXICON_SET.has(clean);
}

export function getLexiconWordCount() {
  return LEXICON_SET.size;
}

export function searchLexiconWords(prefix, limit = 18) {
  const q = String(prefix || '').trim().toUpperCase();
  if (!q) return SORTED_LEXICON.slice(0, limit);
  const matches = [];
  for (let i = 0; i < SORTED_LEXICON.length && matches.length < limit; i++) {
    const w = SORTED_LEXICON[i];
    if (w.startsWith(q)) matches.push(w);
  }
  return matches;
}

export function getLexiconSummaryStats(stripCount) {
  return {
    wordCount: LEXICON_SET.size,
    stripCount,
    minWordLength: 3,
    maxWordLength: 10,
  };
}
