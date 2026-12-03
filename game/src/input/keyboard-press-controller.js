// Full desktop keyboard controls: [1-9], Arrow keys, Enter/Space, Backspace, Tab, H, M, R.

import { getCurrentStripEntry, selectCreaseOnStrip, unfoldCurrentStrip } from '../core/edition-state.js';

export function bindKeyboardPressControls(state, hooks) {
  window.addEventListener('keydown', (event) => {
    const activeTag = document.activeElement?.tagName;
    if (activeTag === 'INPUT' || activeTag === 'TEXTAREA') {
      if (event.key === 'Escape' || event.key === 'Tab') {
        event.preventDefault();
        hooks.onToggleAlmanac();
      }
      return;
    }

    hooks.onUserGesture();

    const key = event.key;
    if (key === 'Tab') {
      event.preventDefault();
      hooks.onToggleAlmanac();
      return;
    }

    if (key === 'Escape' && state.activeScreen === 'almanac') {
      event.preventDefault();
      hooks.onToggleAlmanac();
      return;
    }

    if (key === 'm' || key === 'M') {
      event.preventDefault();
      hooks.onToggleMute();
      return;
    }

    if (key === 'r' || key === 'R') {
      event.preventDefault();
      hooks.onRestartEdition();
      return;
    }

    if (state.activeScreen !== 'desk') {
      if ((key === 'Enter' || key === ' ') && state.activeScreen === 'summary') {
        event.preventDefault();
        hooks.onRestartEdition();
      }
      return;
    }

    if (key === 'h' || key === 'H') {
      event.preventDefault();
      hooks.onRequestHint();
      return;
    }

    if (key === 'Backspace' || key === 'Escape') {
      event.preventDefault();
      if (unfoldCurrentStrip(state)) hooks.onUnfoldStrip();
      return;
    }

    if (key === 'Enter' || key === ' ') {
      event.preventDefault();
      hooks.onAdvanceOrStamp();
      return;
    }

    const strip = getCurrentStripEntry(state);
    const maxCrease = strip.word.length - 1;

    if (key >= '1' && key <= '9') {
      const idx = Number(key);
      if (idx <= maxCrease) {
        event.preventDefault();
        if (selectCreaseOnStrip(state, idx)) hooks.onCreaseSelected(idx);
      }
      return;
    }

    if (key === 'ArrowLeft' || key === 'ArrowRight') {
      event.preventDefault();
      const delta = key === 'ArrowLeft' ? -1 : 1;
      const next = Math.max(1, Math.min(maxCrease, (state.keyboardCursor || 1) + delta));
      state.keyboardCursor = next;
      if (state.pinnedCrease !== null && state.roundPhase === 'selecting') {
        state.hoveredCrease = next === state.pinnedCrease ? null : next;
      }
      hooks.onCreaseHoverChanged();
      return;
    }

    if (key === 'ArrowDown' || key === 'ArrowUp') {
      event.preventDefault();
      if (selectCreaseOnStrip(state, state.keyboardCursor || 1)) {
        hooks.onCreaseSelected(state.keyboardCursor || 1);
      }
    }
  });
}
