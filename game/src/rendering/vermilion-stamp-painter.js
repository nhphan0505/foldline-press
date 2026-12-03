// Paints angled vintage letterpress rubber-stamp seals beside the folded broadsheet strip.

import { PRESS_PALETTE } from '../core/press-constants.js';
import { roundRectPath } from './woodblock-tile-painter.js';

function drawStampSeal(ctx, cx, cy, angleRad, color, bgTint, topLine, mainLine, subLine, scale = 1) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(angleRad);
  ctx.scale(scale, scale);

  const w = 196;
  const h = 88;

  ctx.fillStyle = bgTint;
  roundRectPath(ctx, -w / 2, -h / 2, w, h, 8);
  ctx.fill();

  // Double letterpress rubber-stamp border
  ctx.strokeStyle = color;
  ctx.lineWidth = 3.5;
  roundRectPath(ctx, -w / 2, -h / 2, w, h, 8);
  ctx.stroke();

  ctx.lineWidth = 1.4;
  roundRectPath(ctx, -w / 2 + 5, -h / 2 + 5, w - 10, h - 10, 5);
  ctx.stroke();

  ctx.fillStyle = color;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  ctx.font = '800 11px "Segoe UI", system-ui, sans-serif';
  ctx.fillText(topLine, 0, -24);

  ctx.font = '900 24px Georgia, "Times New Roman", serif';
  ctx.fillText(mainLine, 0, 2);

  ctx.font = '800 12px "Segoe UI", system-ui, sans-serif';
  ctx.fillText(subLine, 0, 26);

  ctx.restore();
}

export function paintStampSeals(ctx, stamp, bounds) {
  const { topLeftX, topRightX, topCenterY, pulseScale } = bounds;

  // Left emerald Top-Word proof seal (clamped safely inside stage margins)
  const leftCx = Math.max(122, Math.min(topLeftX - 118, 224));
  drawStampSeal(
    ctx,
    leftCx,
    topCenterY + 6,
    -0.08,
    PRESS_PALETTE.emerald,
    'rgba(230, 244, 236, 0.94)',
    'TOP WORD STAMPED ✓',
    stamp.topWord,
    `BASE VALUE: ${stamp.scoring.topBase} PTS`,
    1,
  );

  // Right vermilion Twin-Seam x3 or brass Standard stamp seal
  const rightCx = Math.min(1110, Math.max(topRightX + 118, 1008));
  if (stamp.isTwinSeam) {
    drawStampSeal(
      ctx,
      rightCx,
      topCenterY + 6,
      0.09,
      PRESS_PALETTE.vermilion,
      'rgba(252, 236, 233, 0.96)',
      `★ TWIN-SEAM "${stamp.tuckedWord}"`,
      `×3 BONUS`,
      `+${stamp.scoring.points} PTS · STREAK ×${stamp.scoring.streakMultiplier.toFixed(1)}`,
      pulseScale,
    );
  } else {
    drawStampSeal(
      ctx,
      rightCx,
      topCenterY + 6,
      0.07,
      PRESS_PALETTE.brass,
      'rgba(251, 243, 223, 0.95)',
      'STANDARD FOLD',
      `+${stamp.scoring.points} PTS`,
      'TUCK A WORD FOR ×3',
      pulseScale,
    );
  }
}
