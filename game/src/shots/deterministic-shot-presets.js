// Deterministic gameplay scenario presets driven purely through the real edition reducer for verification shots.

import {
  advanceToNextStrip,
  commitCurrentFoldStamp,
  createInitialGameState,
  setCreasePairDirect,
} from '../core/edition-state.js';
import { EDITION_MODES } from '../core/edition-modes.js';
import { STAGE_LOGICAL_WIDTH } from '../core/press-constants.js';
import { snapAnimatorForShot } from '../fold/pleat-spring-animator.js';
import { seedDeterministicShotMotes } from '../rendering/ink-mote-particles.js';

const MORNING_EDITION_PLAYS = [
  [3, 6], // 1. OUTLETS -> OUTS + LET (+108, tot 108)
  [3, 6], // 2. TABLETS -> TABS + LET (+240, tot 348)
  [5, 8], // 3. BRACELETS -> BRACES + LET (+558, tot 906)
  [4, 8], // 4. SHOWBOATS -> SHOWS + BOAT (+504, tot 1410)
  [3, 6], // 5. FEATHERS -> FEARS + THE (+450, tot 1860)
  [5, 9], // 6. CHECKMATES -> CHECKS + MATE (+630, tot 2490)
  [3, 6], // 7. CARPETED -> CARED + PET (+450, tot 2940)
  [3, 7], // 8. BARGAINS -> BARS + GAIN (+378, tot 3318)
  [4, 8], // 9. PLAYMATES -> PLAYS + MATE (+504, tot 3822)
  [5, 9], // 10. FRAMEWORKS -> FRAMES + WORK (+558, tot 4380)
];

function replayRounds(state, completedRounds) {
  for (let i = 0; i < completedRounds; i++) {
    const [l, r] = MORNING_EDITION_PLAYS[i];
    setCreasePairDirect(state, l, r);
    commitCurrentFoldStamp(state);
    if (i < completedRounds - 1 || completedRounds === 10) {
      advanceToNextStrip(state);
    }
  }
}

export function buildDeterministicShotState(shotKey, anim, particles) {
  const key = String(shotKey || '').trim().toLowerCase();
  if (!key) return null;

  const state = createInitialGameState(EDITION_MODES.MORNING, 1);
  state.isShotMode = true;

  if (key === '1' || key === 'cover' || key === 'twin-seam') {
    replayRounds(state, 7);
    snapAnimatorForShot(anim, 1, 0);
    seedDeterministicShotMotes(particles, STAGE_LOGICAL_WIDTH / 2, 108);
    return state;
  }

  if (key === '2' || key === 'hover' || key === 'preview') {
    replayRounds(state, 7);
    advanceToNextStrip(state); // Strip 8: BARGAINS
    state.pinnedCrease = 3;
    state.secondCrease = null;
    state.hoveredCrease = 7;
    state.keyboardCursor = 7;
    snapAnimatorForShot(anim, 0.45, 0);
    particles.motes.length = 0;
    return state;
  }

  if (key === '3' || key === 'almanac' || key === 'lexicon') {
    replayRounds(state, 7);
    state.activeScreen = 'almanac';
    state.almanacQuery = '';
    snapAnimatorForShot(anim, 1, 0);
    particles.motes.length = 0;
    return state;
  }

  if (key === '4' || key === 'summary' || key === 'end') {
    replayRounds(state, 10);
    state.ledger = {
      highScores: [
        { label: 'MORNING EDITION #1', score: state.score, twinSeams: 10, maxStreak: 3, date: 'TODAY', isCurrent: true },
        { label: 'MORNING EDITION #4', score: 3840, twinSeams: 9, maxStreak: 3, date: 'ARCHIVE', isCurrent: false },
        { label: 'DAILY EDITION', score: 3290, twinSeams: 8, maxStreak: 3, date: 'ARCHIVE', isCurrent: false },
        { label: 'MORNING EDITION #2', score: 2610, twinSeams: 7, maxStreak: 3, date: 'ARCHIVE', isCurrent: false },
      ],
      solvedTwinSeams: state.history.map((h) => h.stripWord),
      editionsCompleted: 4,
    };
    snapAnimatorForShot(anim, 1, 0);
    particles.motes.length = 0;
    return state;
  }

  return null;
}
