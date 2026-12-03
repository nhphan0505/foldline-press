// Paints perforated vertical fold creases, numbered [1-9] badges, pinned brass markers, and hover guides.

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

    // Top numbered crease handle badge [1..9] (with inline PIN / HOVER / FOLD pill so bottom bracket stays 100% clean)
    const tag = isPinned ? `${crease.index}·PIN` : isSecond ? `${crease.index}·FOLD` : isHovered ? `${crease.index}·HOVER` : String(crease.index);
    const isTagged = isPinned || isSecond || isHovered;
    const badgeW = isTagged ? (isHovered ? 66 : 56) : 24;
    const badgeH = isTagged ? 24 : 20;
    const bx = crease.x - badgeW / 2;
    const by = layout.stripY - badgeH - 8;

    if (isPinned) {
      ctx.fillStyle = PRESS_PALETTE.brass;
    } else if (isSecond || isHovered) {
      ctx.fillStyle = PRESS_PALETTE.vermilion;
    } else if (isHint) {
      ctx.fillStyle = PRESS_PALETTE.emerald;
    } else {
      ctx.fillStyle = PRESS_PALETTE.paperRecessed;
    }

    roundRectPath(ctx, bx, by, badgeW, badgeH, 5);
    ctx.fill();
    ctx.strokeStyle = isTagged || isHint ? PRESS_PALETTE.inkDeep : '#9C8668';
    ctx.lineWidth = isTagged ? 1.8 : 1.1;
    ctx.stroke();

    ctx.fillStyle = isTagged || isHint ? '#FFFFFF' : PRESS_PALETTE.inkDeep;
    ctx.font = `800 ${isTagged ? 11.5 : 12}px "Segoe UI", system-ui, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(tag, crease.x, by + badgeH / 2 + 0.5);

    ctx.restore();
  }
}
