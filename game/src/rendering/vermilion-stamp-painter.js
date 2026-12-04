// Paints one subtle, clean points badge beside the solved word — leaving calm open breathing room on the stage.

import { PRESS_PALETTE, STAGE_LOGICAL_WIDTH } from '../core/press-constants.js';
import { roundRectPath } from './woodblock-tile-painter.js';

export function paintStampSeals(ctx, stamp, bounds) {
  const { topRightX, topCenterY, pulseScale } = bounds;
  if (STAGE_LOGICAL_WIDTH - topRightX < 130) return;

  const cx = Math.min(STAGE_LOGICAL_WIDTH - 76, topRightX + 74);
  const color = stamp.isTwinSeam ? PRESS_PALETTE.vermilion : PRESS_PALETTE.emerald;

  ctx.save();
  ctx.translate(cx, topCenterY);
  ctx.scale(pulseScale, pulseScale);

  const w = 118;
  const h = 54;
  ctx.fillStyle = color;
  roundRectPath(ctx, -w / 2, -h / 2, w, h, 9);
  ctx.fill();

  ctx.fillStyle = '#FFFFFF';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '900 22px Georgia, "Times New Roman", serif';
  ctx.fillText(`+${stamp.scoring.points}`, 0, -7);
  ctx.font = '800 11.5px "Segoe UI", system-ui, sans-serif';
  ctx.fillText(stamp.isTwinSeam ? `★ ×${stamp.scoring.seamMultiplier} BONUS` : '✓ VALID', 0, 14);
  ctx.restore();
}
