// Master canvas composer orchestrating unfolded strips, live hover bending, and 2.5D stamped pleats.

import { PRESS_PALETTE, STAGE_LOGICAL_WIDTH } from '../core/press-constants.js';
import { getActiveCreasePair, getCurrentStripEntry } from '../core/edition-state.js';
import { computeStripLayout } from '../fold/crease-geometry.js';
import { evaluateCreaseFold } from '../fold/twin-seam-judge.js';
import { paintBookbinderDeskBackdrop } from './desk-and-grain-painter.js';
import { paintWoodblockTile, roundRectPath } from './woodblock-tile-painter.js';
import { paintCreaseGuides } from './crease-guide-painter.js';
import { paintLiveBendPreview } from './live-bend-preview-painter.js';
import { paintStampedFoldWithPleat } from './paper-pleat-25d-painter.js';
import { paintStampSeals } from './vermilion-stamp-painter.js';
import { paintInkParticles } from './ink-mote-particles.js';

function paintIdleInstructionBox(ctx, layout, state, strip) {
  const centerX = STAGE_LOGICAL_WIDTH / 2;
  const boxW = 860;
  const boxH = 88;
  const bx = Math.round(centerX - boxW / 2);
  const by = layout.stripY + layout.tileH + 46;

  ctx.save();
  ctx.fillStyle = PRESS_PALETTE.paperRecessed;
  roundRectPath(ctx, bx, by, boxW, boxH, 9);
  ctx.fill();
  ctx.strokeStyle = PRESS_PALETTE.brass;
  ctx.lineWidth = 1.8;
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  if (state.pinnedCrease !== null) {
    const leftPart = strip.word.slice(0, state.pinnedCrease);
    const rightPart = strip.word.slice(state.pinnedCrease);
    ctx.fillStyle = PRESS_PALETTE.inkDeep;
    ctx.font = '800 18px "Segoe UI", system-ui, sans-serif';
    ctx.fillText(
      `CREASE [${state.pinnedCrease}] PINNED BETWEEN "${leftPart}" AND "${rightPart}" — NOW PICK A 2ND CREASE!`,
      centerX,
      by + 30,
    );
    ctx.fillStyle = PRESS_PALETTE.inkMuted;
    ctx.font = '600 14px "Segoe UI", system-ui, sans-serif';
    ctx.fillText(
      'Hover or press another number [1–9] to bend the middle letters underneath into a live 2.5D V-pleat preview.',
      centerX,
      by + 60,
    );
  } else {
    ctx.fillStyle = PRESS_PALETTE.inkDeep;
    ctx.font = '800 18px "Segoe UI", system-ui, sans-serif';
    ctx.fillText(
      `PICK ANY 2 NUMBERED CREASES [1–${strip.word.length - 1}] TO FOLD "${strip.word}"`,
      centerX,
      by + 30,
    );
    ctx.fillStyle = PRESS_PALETTE.inkMuted;
    ctx.font = '600 14px "Segoe UI", system-ui, sans-serif';
    ctx.fillText(
      `Pressman's Note: "${strip.note}"  ·  Click/drag between creases or press keys 1–${strip.word.length - 1}.`,
      centerX,
      by + 60,
    );
  }
  ctx.restore();
}

export function renderBroadsheetStage(stage, state, anim, particles) {
  const ctx = stage.ctx;
  const strip = getCurrentStripEntry(state);
  const layout = computeStripLayout(strip.word.length);

  ctx.save();
  if (anim.shakeIntensity > 0.1) {
    const sx = Math.sin(anim.shakePhase) * anim.shakeIntensity;
    const sy = Math.cos(anim.shakePhase * 1.3) * anim.shakeIntensity * 0.5;
    ctx.translate(sx, sy);
  }

  paintBookbinderDeskBackdrop(ctx);

  if (state.roundPhase === 'stamped' && state.lastStamp) {
    const bounds = paintStampedFoldWithPleat(ctx, state.lastStamp, anim);
    paintStampSeals(ctx, state.lastStamp, bounds);
    paintInkParticles(ctx, particles);
    ctx.restore();
    return layout;
  }

  // Unfolded / Selecting mode header inside desk stage
  const pair = getActiveCreasePair(state);
  ctx.save();
  ctx.fillStyle = PRESS_PALETTE.inkMuted;
  ctx.font = '800 13px "Segoe UI", system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(
    `UNFOLDED STRIP ${state.roundIndex + 1}/${state.deck.length}:  "${strip.word}"  (${strip.word.length} LETTERS · CREASES 1–${strip.word.length - 1})`,
    26,
    27,
  );
  ctx.textAlign = 'right';
  ctx.fillStyle = PRESS_PALETTE.inkFaint;
  ctx.font = 'italic 600 13px Georgia, "Times New Roman", serif';
  ctx.fillText(`"${strip.note}"`, STAGE_LOGICAL_WIDTH - 26, 27);
  ctx.restore();

  // Backing broadsheet strip parchment behind tiles
  ctx.save();
  ctx.fillStyle = 'rgba(42, 27, 16, 0.16)';
  roundRectPath(ctx, layout.startX - 18, layout.stripY - 6, layout.totalW + 36, layout.tileH + 18, 10);
  ctx.fill();

  ctx.fillStyle = PRESS_PALETTE.paperCream;
  roundRectPath(ctx, layout.startX - 20, layout.stripY - 10, layout.totalW + 40, layout.tileH + 20, 10);
  ctx.fill();
  ctx.strokeStyle = PRESS_PALETTE.walnutMid;
  ctx.lineWidth = 2.4;
  ctx.stroke();
  ctx.restore();

  // Draw woodblock letter tiles
  for (let i = 0; i < strip.word.length; i++) {
    const tile = layout.tiles[i];
    const inTuckRange = Boolean(pair && i >= pair.leftCrease && i < pair.rightCrease);
    paintWoodblockTile(ctx, {
      x: tile.x,
      y: tile.y,
      w: tile.w,
      h: tile.h,
      letter: strip.word[i],
      tone: inTuckRange ? 'tuck_pending' : 'normal',
      fontSize: strip.word.length >= 10 ? 50 : 58,
      showWeight: true,
    });
  }

  // Draw vertical fold creases and [1..L-1] handles
  paintCreaseGuides(ctx, layout, state);

  // Draw live bending 2.5D preview when 2 creases are active/hovered, or clean instruction box
  if (pair) {
    const verdict = evaluateCreaseFold(strip.word, pair.leftCrease, pair.rightCrease);
    paintLiveBendPreview(ctx, layout, pair, verdict);
  } else {
    paintIdleInstructionBox(ctx, layout, state, strip);
  }

  paintInkParticles(ctx, particles);
  ctx.restore();
  return layout;
}
