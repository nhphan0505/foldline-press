// Renders the bottom visible controls legend strip and focused Morning / Daily mode toggle.

import { EDITION_MODES } from '../core/edition-modes.js';

export function renderControlsLegendStrip(els, state) {
  if (els.modeToggleBtn) {
    const isDaily = state.mode === EDITION_MODES.DAILY;
    els.modeToggleBtn.textContent = isDaily
      ? 'MODE: DAILY SEED (SWITCH TO MORNING)'
      : 'MODE: MORNING 10-STRIP (SWITCH TO DAILY)';
  }
}
