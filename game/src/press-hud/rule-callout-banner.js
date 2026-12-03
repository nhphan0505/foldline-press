// Renders the always-visible one-rule callout banner beneath the masthead.

export function renderRuleCalloutBanner(els, state) {
  if (els.ruleText) {
    els.ruleText.textContent =
      'ONE RULE: PICK 2 CREASES TO FOLD THE STRIP · TOP WORD SCORES · TUCK A REAL WORD UNDER FOR TWIN-SEAM ×3';
  }
  if (els.editionTag) {
    els.editionTag.textContent = state.editionLabel;
  }
}
