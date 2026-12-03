// Clean view router switching between Desk Stage, Pressman's Lexicon Almanac, and Edition Summary Sheet.

export function applyActiveScreenView(els, activeScreen) {
  const isDesk = activeScreen === 'desk';
  const isAlmanac = activeScreen === 'almanac';
  const isSummary = activeScreen === 'summary';

  els.deskWorkspace.hidden = !isDesk;
  els.almanacScreen.hidden = !isAlmanac;
  els.summaryScreen.hidden = !isSummary;
}
