// Draws the sunlit 1920s bookbinder's cutting mat, brass corner inlays, and pica ruler marks.

import { PRESS_PALETTE, STAGE_LOGICAL_HEIGHT, STAGE_LOGICAL_WIDTH } from '../core/press-constants.js';

export function paintBookbinderDeskBackdrop(ctx) {
  const w = STAGE_LOGICAL_WIDTH;
  const h = STAGE_LOGICAL_HEIGHT;

  // Sunlit cream desk mat radial gradient
  const grad = ctx.createRadialGradient(w * 0.5, h * 0.32, 80, w * 0.5, h * 0.52, w * 0.68);
  grad.addColorStop(0, '#FBF6EB');
  grad.addColorStop(0.65, PRESS_PALETTE.paperCream);
  grad.addColorStop(1, '#E6D8BE');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Subtle bookbinder's pica alignment grid (very delicate, never competes with type)
  ctx.save();
  ctx.strokeStyle = 'rgba(138, 114, 82, 0.11)';
  ctx.lineWidth = 1;
  for (let x = 44; x < w - 20; x += 44) {
    ctx.beginPath();
    ctx.moveTo(x + 0.5, 16);
    ctx.lineTo(x + 0.5, h - 16);
    ctx.stroke();
  }
  for (let y = 44; y < h - 16; y += 44) {
    ctx.beginPath();
    ctx.moveTo(16, y + 0.5);
    ctx.lineTo(w - 16, y + 0.5);
    ctx.stroke();
  }
  ctx.restore();

  // Subtle horizontal paper fiber specks (deterministic hash pattern)
  ctx.save();
  ctx.fillStyle = 'rgba(105, 82, 54, 0.045)';
  for (let i = 0; i < 140; i++) {
    const px = ((i * 197 + 41) % (w - 32)) + 16;
    const py = ((i * 89 + 23) % (h - 32)) + 16;
    const len = 8 + (i % 16);
    ctx.fillRect(px, py, len, 1);
  }
  ctx.restore();

  // Inner brass press rule border
  ctx.save();
  ctx.strokeStyle = PRESS_PALETTE.brass;
  ctx.lineWidth = 2;
  ctx.strokeRect(8, 8, w - 16, h - 16);
  ctx.strokeStyle = 'rgba(58, 38, 24, 0.25)';
  ctx.lineWidth = 1;
  ctx.strokeRect(13, 13, w - 26, h - 26);

  // Vintage brass corner brackets
  const corners = [
    [8, 8, 1, 1],
    [w - 8, 8, -1, 1],
    [8, h - 8, 1, -1],
    [w - 8, h - 8, -1, -1],
  ];
  ctx.strokeStyle = PRESS_PALETTE.walnutMid;
  ctx.lineWidth = 3;
  for (const [cx, cy, sx, sy] of corners) {
    ctx.beginPath();
    ctx.moveTo(cx, cy + sy * 16);
    ctx.lineTo(cx, cy);
    ctx.lineTo(cx + sx * 16, cy);
    ctx.stroke();
  }
  ctx.restore();
}
