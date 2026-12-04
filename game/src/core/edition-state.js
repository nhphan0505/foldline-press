// Central edition state container and transition reducer for FOLDLINE.

import { EDITION_STRIP_COUNT } from './press-constants.js';
import { EDITION_MODES, createEditionSpec } from './edition-modes.js';
import { buildMorningEditionDeck } from '../dictionary/morning-edition-deck.js';
import { evaluateCreaseFold } from '../fold/twin-seam-judge.js';
import { computeStampScore } from '../fold/score-arithmetic.js';
import { listAlternativeStripWords } from '../dictionary/strip-fold-solver.js';
import { loadPressLedger, recordCompletedEdition, recordSolvedTwinSeam } from './high-score-ledger.js';

export function createInitialGameState(mode = EDITION_MODES.MORNING, runCounter = 1) {
  const spec = createEditionSpec(mode, runCounter);
  const deck = buildMorningEditionDeck(spec.seed, EDITION_STRIP_COUNT, spec.useSignatureFirst);
  const ledger = loadPressLedger();

  return {
    mode: spec.mode,
    volumeIndex: spec.volumeIndex,
    totalVolumes: spec.totalVolumes,
    editionLabel: spec.label,
    modeShortLabel: spec.shortLabel,
    runCounter,
    activeScreen: 'desk', // 'desk' | 'almanac' | 'summary'
    deck,
    roundIndex: 0,
    score: 0,
    twinStreak: 0,
    maxTwinStreak: 0,
    maxStreakTier: 0,
    twinSeamsFound: 0,
    waxSeals: 3,
    maxWaxSeals: 3,
    lastSlip: null,
    pinnedCrease: null,
    secondCrease: null,
    hoveredCrease: null,
    keyboardCursor: 1,
    hintReveal: null,
    roundPhase: 'selecting', // 'selecting' | 'stamped' | 'complete'
    lastStamp: null,
    history: [],
    ledger,
    muted: false,
    almanacQuery: '',
    isShotMode: false,
  };
}

export function getCurrentStripEntry(state) {
  return state.deck[state.roundIndex] || state.deck[state.deck.length - 1];
}

export function getActiveCreasePair(state) {
  if (state.roundPhase === 'stamped' && state.lastStamp) {
    return {
      leftCrease: state.lastStamp.leftCrease,
      rightCrease: state.lastStamp.rightCrease,
      isPreviewOnly: false,
    };
  }
  if (state.pinnedCrease !== null && state.secondCrease !== null && state.pinnedCrease !== state.secondCrease) {
    return {
      leftCrease: Math.min(state.pinnedCrease, state.secondCrease),
      rightCrease: Math.max(state.pinnedCrease, state.secondCrease),
      isPreviewOnly: false,
    };
  }
  if (state.pinnedCrease !== null && state.hoveredCrease !== null && state.pinnedCrease !== state.hoveredCrease) {
    return {
      leftCrease: Math.min(state.pinnedCrease, state.hoveredCrease),
      rightCrease: Math.max(state.pinnedCrease, state.hoveredCrease),
      isPreviewOnly: true,
    };
  }
  return null;
}

export function selectCreaseOnStrip(state, creaseIndex) {
  if (state.roundPhase !== 'selecting') return false;
  const strip = getCurrentStripEntry(state);
  const maxCrease = strip.word.length - 1;
  if (creaseIndex < 1 || creaseIndex > maxCrease) return false;

  state.keyboardCursor = creaseIndex;

  if (state.pinnedCrease === null) {
    state.pinnedCrease = creaseIndex;
    state.secondCrease = null;
    return true;
  }

  if (state.pinnedCrease === creaseIndex) {
    state.pinnedCrease = state.secondCrease;
    state.secondCrease = null;
    return true;
  }

  if (state.secondCrease === creaseIndex) {
    state.secondCrease = null;
    return true;
  }

  state.secondCrease = creaseIndex;
  return true;
}

export function setCreasePairDirect(state, firstCrease, secondCrease) {
  if (state.roundPhase !== 'selecting') return false;
  const strip = getCurrentStripEntry(state);
  const maxCrease = strip.word.length - 1;
  if (firstCrease < 1 || firstCrease > maxCrease || secondCrease < 1 || secondCrease > maxCrease) return false;
  if (firstCrease === secondCrease) return false;
  state.pinnedCrease = Math.min(firstCrease, secondCrease);
  state.secondCrease = Math.max(firstCrease, secondCrease);
  state.keyboardCursor = state.secondCrease;
  return true;
}

export function unfoldCurrentStrip(state) {
  if (state.roundPhase !== 'selecting') return false;
  if (state.secondCrease !== null) {
    state.secondCrease = null;
    return true;
  }
  if (state.pinnedCrease !== null) {
    state.pinnedCrease = null;
    return true;
  }
  return false;
}

export function commitCurrentFoldStamp(state) {
  if (state.roundPhase !== 'selecting') return { ok: false, reason: 'already_stamped' };
  const strip = getCurrentStripEntry(state);
  const pair = getActiveCreasePair(state);
  if (!pair) return { ok: false, reason: 'need_two_creases' };

  const verdict = evaluateCreaseFold(strip.word, pair.leftCrease, pair.rightCrease);
  if (!verdict.canStamp) {
    state.waxSeals = Math.max(0, state.waxSeals - 1);
    state.lastSlip = {
      word: verdict.topWord,
      creases: `${pair.leftCrease}&${pair.rightCrease}`,
      reason: verdict.shortSlip || 'Not in 6,026-word lexicon',
    };
    return { ok: false, reason: verdict.status, verdict };
  }

  const scoring = computeStampScore(verdict, state.twinStreak);
  state.score += scoring.points;
  state.twinStreak = scoring.nextStreakCount;
  if (state.twinStreak > state.maxTwinStreak) state.maxTwinStreak = state.twinStreak;
  if (scoring.streakTier > state.maxStreakTier) state.maxStreakTier = scoring.streakTier;
  if (verdict.isTwinSeam) {
    state.twinSeamsFound += 1;
    state.ledger = recordSolvedTwinSeam(strip.word);
  }

  const alternatives = listAlternativeStripWords(strip.word, verdict.topWord, 5);
  const optimal = strip.solved.optimalTwinSeam;
  const matchedOptimal = Boolean(
    optimal &&
      verdict.isTwinSeam &&
      verdict.topWord === optimal.topWord &&
      verdict.tuckedWord === optimal.tuckedWord,
  );

  const stampRecord = {
    roundNumber: state.roundIndex + 1,
    stripWord: strip.word,
    leftCrease: pair.leftCrease,
    rightCrease: pair.rightCrease,
    leftWing: verdict.leftWing,
    tuckedWord: verdict.tuckedWord,
    rightWing: verdict.rightWing,
    topWord: verdict.topWord,
    isTwinSeam: verdict.isTwinSeam,
    matchedOptimal,
    optimal,
    scoring,
    alternatives,
  };

  state.lastStamp = stampRecord;
  state.history.push(stampRecord);
  state.roundPhase = 'stamped';
  state.hintReveal = null;

  return { ok: true, stamp: stampRecord };
}

export function advanceToNextStrip(state) {
  if (state.roundPhase !== 'stamped') return false;
  if (state.roundIndex + 1 >= state.deck.length) {
    state.roundPhase = 'complete';
    state.activeScreen = 'summary';
    if (!state.isShotMode) {
      state.ledger = recordCompletedEdition({
        label: state.editionLabel,
        score: state.score,
        twinSeams: state.twinSeamsFound,
        maxStreak: Math.max(1, state.maxStreakTier),
      });
    }
    return true;
  }

  state.roundIndex += 1;
  state.roundPhase = 'selecting';
  state.pinnedCrease = null;
  state.secondCrease = null;
  state.hoveredCrease = null;
  state.keyboardCursor = 1;
  state.lastStamp = null;
  state.hintReveal = null;
  return true;
}
