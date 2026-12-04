// Draws tactile letterpress woodblock letter tiles with carved bevels and corner point weights.

import { PRESS_PALETTE } from '../core/press-constants.js';
import { getLetterWeight } from '../dictionary/letter-press-weights.js';

export function roundRectPath(ctx, x, y, w, h, r) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

export function paintWoodblockTile(ctx, options) {
  const {
    x,
    y,
    w,
    h,
    letter,
    tone = 'normal', // 'normal' | 'tuck_pending' | 'joined_top' | 'tucked_pleat'
    fontSize = 56,
    showWeight = true,
  } = options;

  const ch = String(letter || '').toUpperCase();
  const pts = getLetterWeight(ch);

  ctx.save();

  // Tactile tile shadow
  ctx.fillStyle = tone === 'tucked_pleat' ? 'rgba(42, 27, 16, 0.22)' : 'rgba(42, 27, 16, 0.18)';
  roundRectPath(ctx, x + 2, y + 4, w, h, 7);
  ctx.fill();

  // Tile face fill
  if (tone === 'tuck_pending') {
    ctx.fillStyle = '#FAE1AE';
  } else if (tone === 'invalid_top') {
    ctx.fillStyle = '#FCEAE7';
  } else if (tone === 'joined_top') {
    ctx.fillStyle = '#E4F4EB';
  } else if (tone === 'tucked_pleat') {
    ctx.fillStyle = '#FDE9BE';
  } else {
    ctx.fillStyle = PRESS_PALETTE.paperBright;
  }
  roundRectPath(ctx, x, y, w, h, 8);
  ctx.fill();

  // Outer carved border
  if (tone === 'tuck_pending') {
    ctx.strokeStyle = PRESS_PALETTE.vermilion;
    ctx.lineWidth = 2.8;
  } else if (tone === 'invalid_top') {
    ctx.strokeStyle = '#B3483A';
    ctx.lineWidth = 2.6;
  } else if (tone === 'joined_top') {
    ctx.strokeStyle = PRESS_PALETTE.emerald;
    ctx.lineWidth = 3;
  } else if (tone === 'tucked_pleat') {
    ctx.strokeStyle = PRESS_PALETTE.vermilion;
    ctx.lineWidth = 2.6;
  } else {
    ctx.strokeStyle = PRESS_PALETTE.walnutMid;
    ctx.lineWidth = 2.2;
  }
  ctx.stroke();

  // Inner letterpress hairline bevel
  ctx.strokeStyle =
    tone === 'tuck_pending'
      ? 'rgba(181, 132, 40, 0.35)'
      : 'rgba(138, 114, 82, 0.32)';
  ctx.lineWidth = 1;
  roundRectPath(ctx, x + 4.5, y + 4.5, w - 9, h - 9, 4);
  ctx.stroke();

  // Letterpress slab glyph
  ctx.fillStyle = tone === 'tuck_pending' ? '#6A3F14' : PRESS_PALETTE.inkDeep;
  ctx.font = `900 ${fontSize}px Georgia, "Times New Roman", serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(ch, x + w / 2, y + h / 2 - (showWeight ? 3 : 0));

  // Corner woodblock point value
  if (showWeight) {
    ctx.fillStyle = tone === 'tuck_pending' ? '#8C591A' : PRESS_PALETTE.inkFaint;
    ctx.font = '700 13px "Segoe UI", system-ui, sans-serif';
    ctx.textAlign = 'right';
    ctx.textBaseline = 'bottom';
    ctx.fillText(String(pts), x + w - 7, y + h - 5);
  }

  ctx.restore();
}
