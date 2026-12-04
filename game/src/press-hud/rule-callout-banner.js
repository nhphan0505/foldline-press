// Renders THE TWIST: 3 vivid fold-payoff tiers (×1 / ×3 / ×4) + streak rule in plain, scannable English.

export function renderRuleCalloutBanner(els) {
  if (!els.twistList) return;
  els.twistList.innerHTML = [
    '<li><span class="step-num is-x1">×1</span><span><strong>Outer Word</strong> — Pinch ends to spell a word.</span></li>',
    '<li><span class="step-num is-x3">×3</span><span><strong>Twin-Fold</strong> — Tuck a 3-letter word under.</span></li>',
    '<li><span class="step-num is-x4">×4</span><span><strong>Grand Tuck</strong> — Tuck a 4+ letter word under!</span></li>',
  ].join('');
}
