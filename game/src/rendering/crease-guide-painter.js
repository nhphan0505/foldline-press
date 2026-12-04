// Paints perforated vertical fold creases and clear numbered crease pins [1..9] above the strip.

import { PRESS_PALETTE } from '../core/press-constants.js';
import { roundRectPath } from './woodblock-tile-painter.js';

export function paintCreaseGuides(ctx, layout, state) {
  const { pinnedCrease, secondCrease, hoveredCrease, keyboardCursor, hintReveal } = state;

  for (const crease of layout.creases) {
    const isPinned = crease.index === pinnedCrease;
    const isSecond = crease.index === secondCrease;
    const isHovered = crease.index === hoveredCrease;
    const isHint = hintReveal?.highlightCrease === crease.index;
    const isCursor = crease.index === keyboardCursor && state.roundPhase === 'selecting';

    const activeColor = isPinned
      ? PRESS_PALETTE.brass
      : isSecond || isHovered
        ? PRESS_PALETTE.vermilion
        : isHint
          ? PRESS_PALETTE.emerald
          : isCursor
            ? PRESS_PALETTE.walnutWarm
            : 'rgba(107, 91, 75, 0.55)';

    ctx.save();

    // Vertical perforated fold line
    ctx.strokeStyle = activeColor;
    ctx.lineWidth = isPinned || isSecond || isHovered ? 3.5 : 1.8;
    ctx.setLineDash(isPinned || isSecond ? [7, 4] : [5, 5]);
    ctx.beginPath();
    ctx.moveTo(crease.x, layout.stripY - 12);
    ctx.lineTo(crease.x, layout.stripY + layout.tileH + 12);
    ctx.stroke();
    ctx.setLineDash([]);

    // Top numbered crease pin badge
    const isTagged = isPinned || isSecond || isHovered;
    const tag = isPinned
      ? `▼ ${crease.index} PIN`
      : isSecond
        ? `▼ ${crease.index} FOLD`
        : isHovered
          ? `▼ ${crease.index}`
          : String(crease.index);
    const badgeW = isPinned ? 64 : isSecond ? 70 : isHovered ? 46 : 26;
    const badgeH = isTagged ? 26 : 22;
    const bx = crease.x - badgeW / 2;
    const by = layout.stripY - badgeH - 12;

    if (isPinned) {
      ctx.fillStyle = PRESS_PALETTE.brass;
    } else if (isSecond || isHovered) {
      ctx.fillStyle = PRESS_PALETTE.vermilion;
    } else if (isHint) {
      ctx.fillStyle = PRESS_PALETTE.emerald;
    } else {
      ctx.fillStyle = PRESS_PALETTE.paperRecessed;
    }

    roundRectPath(ctx, bx, by, badgeW, badgeH, 6);
    ctx.fill();
    ctx.strokeStyle = isTagged || isHint ? PRESS_PALETTE.inkDeep : '#9C8668';
    ctx.lineWidth = isTagged ? 1.8 : 1.2;
    ctx.stroke();

    ctx.fillStyle = isTagged || isHint ? '#FFFFFF' : PRESS_PALETTE.inkDeep;
    ctx.font = `900 ${isTagged ? 12.5 : 13}px "Segoe UI", system-ui, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(tag, crease.x, by + badgeH / 2 + 0.5);

    ctx.restore();
  }
}
