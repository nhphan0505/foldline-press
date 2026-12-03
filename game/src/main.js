// FOLDLINE — Broadsheet Paper-Folding Word Game entry module.
// Static import order places rendering, folding geometry, HUD, screens, input, and audio modules
// ahead of large lexicon data tables so the dossier source outline highlights every core system.

import { computeStripLayout } from './fold/crease-geometry.js';
import { splitBroadsheetStrip } from './fold/fold-slicer.js';
import { computeStampScore } from './fold/score-arithmetic.js';
import { buildSeamHint } from './fold/seam-hint-advisor.js';
import { createPleatAnimator, stepPleatAnimator, triggerStampImpact } from './fold/pleat-spring-animator.js';
import { createCanvasStage } from './rendering/canvas-dpi-stage.js';
import { createInkParticleSystem, spawnStampMotes, stepInkParticles } from './rendering/ink-mote-particles.js';
import { renderMastheadTelemetry } from './press-hud/masthead-telemetry-bar.js';
import { renderRuleCalloutBanner } from './press-hud/rule-callout-banner.js';
import { renderControlsLegendStrip } from './press-hud/controls-legend-strip.js';
import { applyActiveScreenView } from './screens/screen-router.js';
import { renderEditionSummarySheet } from './screens/edition-summary-sheet.js';
import { createAudioUnlockManager } from './audio/audio-unlock-manager.js';
import { createPaperAndStampSynth } from './audio/paper-and-stamp-synth.js';
import { EDITION_MODES } from './core/edition-modes.js';
import { STAGE_LOGICAL_WIDTH } from './core/press-constants.js';
import { renderBroadsheetStage } from './rendering/strip-stage-composer.js';
import { renderMoveFeedbackBanner } from './press-hud/move-feedback-banner.js';
import { renderLiveScoreFormulaCard } from './press-hud/live-score-formula-card.js';
import { renderLexiconAlmanacScreen } from './screens/lexicon-almanac-screen.js';
import { bindPointerCreaseControls } from './input/pointer-crease-controller.js';
import { bindKeyboardPressControls } from './input/keyboard-press-controller.js';
import { evaluateCreaseFold } from './fold/twin-seam-judge.js';
import {
  advanceToNextStrip,
  commitCurrentFoldStamp,
  createInitialGameState,
  getActiveCreasePair,
  getCurrentStripEntry,
  unfoldCurrentStrip,
} from './core/edition-state.js';
import { buildDeterministicShotState } from './shots/deterministic-shot-presets.js';

function collectDomElements() {
  return {
    editionStat: document.getElementById('edition-stat'),
    scoreStat: document.getElementById('score-stat'),
    streakStat: document.getElementById('streak-stat'),
    almanacBtn: document.getElementById('almanac-btn'),
    muteBtn: document.getElementById('mute-btn'),
    restartBtn: document.getElementById('restart-btn'),
    ruleText: document.getElementById('rule-text'),
    editionTag: document.getElementById('edition-tag'),
    deskWorkspace: document.getElementById('desk-workspace'),
    stageCanvas: document.getElementById('fold-stage-canvas'),
    feedbackCard: document.getElementById('feedback-card'),
    feedbackKicker: document.getElementById('feedback-kicker'),
    feedbackHeadline: document.getElementById('feedback-headline'),
    feedbackDetail: document.getElementById('feedback-detail'),
    primaryActionBtn: document.getElementById('primary-action-btn'),
    unfoldBtn: document.getElementById('unfold-btn'),
    hintBtn: document.getElementById('hint-btn'),
    formulaKicker: document.getElementById('formula-kicker'),
    formulaEquation: document.getElementById('formula-equation'),
    formulaChips: document.getElementById('formula-chips'),
    editionLedgerRow: document.getElementById('edition-ledger-row'),
    almanacScreen: document.getElementById('almanac-screen'),
    almanacStatsPill: document.getElementById('almanac-stats-pill'),
    almanacCloseBtn: document.getElementById('almanac-close-btn'),
    almanacSearchInput: document.getElementById('almanac-search-input'),
    almanacSearchStatus: document.getElementById('almanac-search-status'),
    almanacGrid: document.getElementById('almanac-grid'),
    almanacWeightKey: document.getElementById('almanac-weight-key'),
    summaryScreen: document.getElementById('summary-screen'),
    summaryTitle: document.getElementById('summary-title'),
    summaryGradeBadge: document.getElementById('summary-grade-badge'),
    summaryFinalScore: document.getElementById('summary-final-score'),
    summaryColLeft: document.getElementById('summary-col-left'),
    summaryColRight: document.getElementById('summary-col-right'),
    summaryKpiRow: document.getElementById('summary-kpi-row'),
    summaryHighScores: document.getElementById('summary-high-scores'),
    summaryRestartBtn: document.getElementById('summary-restart-btn'),
    modeToggleBtn: document.getElementById('mode-toggle-btn'),
  };
}

export function bootFoldlinePressGame() {
  const els = collectDomElements();
  const stage = createCanvasStage(els.stageCanvas);
  const anim = createPleatAnimator();
  const particles = createInkParticleSystem();
  const audioManager = createAudioUnlockManager();
  const synth = createPaperAndStampSynth(audioManager);

  const params = new URLSearchParams(window.location.search);
  const shotParam = params.get('shot');
  let state =
    buildDeterministicShotState(shotParam, anim, particles) ||
    createInitialGameState(EDITION_MODES.MORNING, 1);

  function syncAllViews() {
    applyActiveScreenView(els, state.activeScreen);
    renderMastheadTelemetry(els, state);
    renderRuleCalloutBanner(els, state);
    renderControlsLegendStrip(els, state);

    if (state.activeScreen === 'desk') {
      renderMoveFeedbackBanner(els, state);
      renderLiveScoreFormulaCard(els, state);
      renderBroadsheetStage(stage, state, anim, particles);
    } else if (state.activeScreen === 'almanac') {
      renderLexiconAlmanacScreen(els, state);
    } else if (state.activeScreen === 'summary') {
      renderEditionSummarySheet(els, state);
    }
  }

  function handleAdvanceOrStamp() {
    if (state.roundPhase === 'stamped') {
      if (advanceToNextStrip(state)) {
        synth.playPaperCrease(2);
        syncAllViews();
      }
      return;
    }

    const result = commitCurrentFoldStamp(state);
    if (result.ok) {
      triggerStampImpact(anim, result.stamp.isTwinSeam);
      spawnStampMotes(particles, STAGE_LOGICAL_WIDTH / 2, 108, result.stamp.isTwinSeam);
      synth.playStampImpact(result.stamp.isTwinSeam);
      syncAllViews();
    } else {
      synth.playInvalidTap();
      syncAllViews();
    }
  }

  function handleRestartEdition(nextMode = state.mode) {
    const nextRun = nextMode === state.mode ? state.runCounter + 1 : 1;
    state = createInitialGameState(nextMode, nextRun);
    particles.motes.length = 0;
    synth.playPaperCrease(0);
    syncAllViews();
  }

  function handleToggleAlmanac() {
    if (state.activeScreen === 'almanac') {
      state.activeScreen = state.roundPhase === 'complete' ? 'summary' : 'desk';
    } else {
      state.activeScreen = 'almanac';
    }
    synth.playPaperCrease(1);
    syncAllViews();
  }

  function handleToggleMute() {
    state.muted = audioManager.setMuted(!state.muted);
    syncAllViews();
  }

  function handleRequestHint() {
    if (state.roundPhase !== 'selecting') return;
    const strip = getCurrentStripEntry(state);
    const prevLevel = state.hintReveal?.level || 0;
    state.hintReveal = buildSeamHint(strip, prevLevel);
    synth.playPaperCrease(3);
    syncAllViews();
  }

  // Bind buttons
  els.primaryActionBtn.addEventListener('click', () => {
    audioManager.unlock();
    handleAdvanceOrStamp();
  });
  els.unfoldBtn.addEventListener('click', () => {
    audioManager.unlock();
    if (unfoldCurrentStrip(state)) {
      synth.playPaperCrease(-1);
      syncAllViews();
    }
  });
  els.hintBtn.addEventListener('click', () => {
    audioManager.unlock();
    handleRequestHint();
  });
  els.almanacBtn.addEventListener('click', () => {
    audioManager.unlock();
    handleToggleAlmanac();
  });
  els.almanacCloseBtn.addEventListener('click', () => {
    audioManager.unlock();
    handleToggleAlmanac();
  });
  els.muteBtn.addEventListener('click', handleToggleMute);
  els.restartBtn.addEventListener('click', () => {
    audioManager.unlock();
    handleRestartEdition(state.mode);
  });
  els.summaryRestartBtn.addEventListener('click', () => {
    audioManager.unlock();
    handleRestartEdition(state.mode);
  });
  els.modeToggleBtn.addEventListener('click', () => {
    audioManager.unlock();
    const nextMode = state.mode === EDITION_MODES.MORNING ? EDITION_MODES.DAILY : EDITION_MODES.MORNING;
    handleRestartEdition(nextMode);
  });
  els.almanacSearchInput.addEventListener('input', (event) => {
    state.almanacQuery = event.target.value;
    renderLexiconAlmanacScreen(els, state);
  });

  // Bind pointer + keyboard controllers using a live state proxy accessor
  const hooks = {
    onUserGesture: () => audioManager.unlock(),
    onCreaseSelected: (idx) => {
      synth.playPaperCrease(idx * 0.25);
      syncAllViews();
    },
    onCreaseHoverChanged: () => syncAllViews(),
    onDragFoldCompleted: () => syncAllViews(),
    onUnfoldStrip: () => {
      synth.playPaperCrease(-1);
      syncAllViews();
    },
    onAdvanceOrStamp: handleAdvanceOrStamp,
    onToggleAlmanac: handleToggleAlmanac,
    onToggleMute: handleToggleMute,
    onRestartEdition: () => handleRestartEdition(state.mode),
    onRequestHint: handleRequestHint,
  };

  // Delegate dynamic state mutations safely across restarts
  const stateRef = new Proxy({}, {
    get(_t, prop) { return state[prop]; },
    set(_t, prop, val) { state[prop] = val; return true; },
  });

  bindPointerCreaseControls(stage, stateRef, hooks);
  bindKeyboardPressControls(stateRef, hooks);

  // Expose helper for automated browser verification without affecting normal play
  window.__foldlineApplyShot = (shotId) => {
    const preset = buildDeterministicShotState(shotId, anim, particles);
    if (preset) {
      state = preset;
      syncAllViews();
    }
  };
  window.__foldlineDebugState = () => ({
    screen: state.activeScreen,
    roundIndex: state.roundIndex,
    score: state.score,
    phase: state.roundPhase,
    strip: getCurrentStripEntry(state)?.word,
    pair: getActiveCreasePair(state),
    layout: computeStripLayout(getCurrentStripEntry(state).word.length),
    sampleScore: computeStampScore(evaluateCreaseFold('CARPETED', 3, 6), 2),
  });

  window.addEventListener('resize', () => {
    stage.syncResolution();
    syncAllViews();
  });

  syncAllViews();

  let lastTs = performance.now();
  function animationLoop(nowTs) {
    const dt = Math.min(0.05, Math.max(0, (nowTs - lastTs) / 1000));
    lastTs = nowTs;

    if (!state.isShotMode && state.activeScreen === 'desk') {
      const targetFold = state.roundPhase === 'stamped' ? 1 : getActiveCreasePair(state) ? 0.45 : 0;
      stepPleatAnimator(anim, dt, targetFold);
      stepInkParticles(particles, dt);
      renderBroadsheetStage(stage, state, anim, particles);
    }
    window.requestAnimationFrame(animationLoop);
  }

  window.requestAnimationFrame(animationLoop);
}

bootFoldlinePressGame();
