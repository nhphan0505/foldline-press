// Updates the mode switcher pill inside the calm right sidebar.

import { EDITION_MODES } from '../core/edition-modes.js';

export function renderControlsLegendStrip(els, state) {
  if (!els.modeToggleBtn) return;
  els.modeToggleBtn.textContent =
    state.mode === EDITION_MODES.MORNING
      ? 'Morning 10-Strip · Switch to Daily'
      : 'Daily Seed · Switch to Morning';
}
