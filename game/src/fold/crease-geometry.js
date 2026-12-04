// Tile layout and numbered crease hitbox geometry for the spacious 908x532 Hero Paper Stage.

import { STAGE_LOGICAL_WIDTH } from '../core/press-constants.js';

export function computeStripLayout(wordLength) {
  const count = Math.max(3, Number(wordLength) || 8);
  const tileW = count >= 10 ? 68 : count === 9 ? 76 : count === 8 ? 84 : 92;
  const tileH = 104;
  const creaseGap = count >= 10 ? 15 : count === 9 ? 17 : 20;
  const totalW = count * tileW + (count - 1) * creaseGap;
  const startX = Math.round((STAGE_LOGICAL_WIDTH - totalW) / 2);
  const stripY = 62;

  const tiles = [];
  for (let i = 0; i < count; i++) {
    const x = startX + i * (tileW + creaseGap);
    tiles.push({
      index: i,
      x,
      y: stripY,
      w: tileW,
      h: tileH,
      cx: x + tileW / 2,
      cy: stripY + tileH / 2,
    });
  }

  const creases = [];
  for (let c = 1; c < count; c++) {
    const leftTile = tiles[c - 1];
    const rightTile = tiles[c];
    const cx = (leftTile.x + leftTile.w + rightTile.x) / 2;
    creases.push({
      index: c,
      x: cx,
      yTop: stripY - 34,
      yBottom: stripY + tileH + 28,
      hitHalfWidth: Math.max(20, Math.floor((tileW * 0.34 + creaseGap) / 2)),
    });
  }

  return {
    count,
    tileW,
    tileH,
    creaseGap,
    totalW,
    startX,
    stripY,
    tiles,
    creases,
  };
}

export function hitTestCrease(layout, stageX, stageY) {
  if (stageY < layout.stripY - 46 || stageY > layout.stripY + layout.tileH + 46) return null;
  let best = null;
  let bestDist = Infinity;
  for (const crease of layout.creases) {
    const dist = Math.abs(stageX - crease.x);
    if (dist <= crease.hitHalfWidth && dist < bestDist) {
      best = crease.index;
      bestDist = dist;
    }
  }
  return best;
}
