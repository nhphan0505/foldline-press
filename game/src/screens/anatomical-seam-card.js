// Builds a giant 48px-tile visual word-fold row for the "ONE FOLD · TWO WORDS" guide screen.

function renderTileCluster(letters, cls) {
  return letters
    .split('')
    .map((ch) => `<span class="guide-tile ${cls}">${ch}</span>`)
    .join('');
}

export function buildAnatomicalSeamCardHtml(item, solvedSet) {
  const word = item.word;
  const leftWing = word.slice(0, item.leftCrease);
  const tucked = word.slice(item.leftCrease, item.rightCrease);
  const rightWing = word.slice(item.rightCrease);
  const mult = tucked.length >= 4 ? 4 : 3;
  const isSolved = solvedSet.has(word);

  return `
    <article class="guide-fold-row ${isSolved ? 'is-solved' : ''}">
      <div class="guide-strip-side">
        <div class="guide-cluster">${renderTileCluster(leftWing, 'tile-outer')}</div>
        <span class="guide-crease-pin" aria-hidden="true">▼</span>
        <div class="guide-cluster guide-tuck-box">${renderTileCluster(tucked, 'tile-tuck')}</div>
        <span class="guide-crease-pin" aria-hidden="true">▼</span>
        <div class="guide-cluster">${renderTileCluster(rightWing, 'tile-outer')}</div>
      </div>

      <span class="guide-arrow" aria-hidden="true">→</span>

      <div class="guide-result-side">
        <span class="guide-word-top">${item.topWord}</span>
        <span class="guide-word-plus">+</span>
        <span class="guide-word-tuck">${item.tuckedWord}</span>
        <span class="guide-mult-badge ${mult === 4 ? 'is-x4' : ''}">×${mult}</span>
      </div>
    </article>
  `;
}
