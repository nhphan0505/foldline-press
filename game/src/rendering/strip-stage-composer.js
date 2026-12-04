// Master canvas composer for the calm, spacious 908x532 Hero Paper Stage.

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

function paintCalmIdlePrompt(ctx, layout, state, strip) {
  const centerX = STAGE_LOGICAL_WIDTH / 2;
  const baseY = layout.stripY + layout.tileH + 106;

  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  if (state.pinnedCrease !== null) {
    const leftPart = strip.word.slice(0, state.pinnedCrease);
    const rightPart = strip.word.slice(state.pinnedCrease);
    ctx.fillStyle = PRESS_PALETTE.inkDeep;
    ctx.font = '900 30px Georgia, "Times New Roman", serif';
    ctx.fillText(`Crease [${state.pinnedCrease}] Pinned — Pick a 2nd Crease`, centerX, baseY);

    ctx.fillStyle = PRESS_PALETTE.inkMuted;
    ctx.font = '700 17px "Segoe UI", system-ui, sans-serif';
    ctx.fillText(
      `Split after "${leftPart}" · Hover or press [1–${strip.word.length - 1}] on "${rightPart}" to preview the fold.`,
      centerX,
      baseY + 42,
    );
  } else {
    ctx.fillStyle = PRESS_PALETTE.inkDeep;
    ctx.font = '900 32px Georgia, "Times New Roman", serif';
    ctx.fillText(`Pick Any Two Creases [1–${strip.word.length - 1}] Above`, centerX, baseY);

    ctx.fillStyle = PRESS_PALETTE.inkMuted;
    ctx.font = '700 17px "Segoe UI", system-ui, sans-serif';
    ctx.fillText(
      'Click or drag between two creases to fold the middle letters underneath.',
      centerX,
      baseY + 42,
    );
  }

  // Clean visual mini-example pill
  const exW = 540;
  const exH = 52;
  const exY = baseY + 86;
  ctx.fillStyle = PRESS_PALETTE.paperRecessed;
  roundRectPath(ctx, centerX - exW / 2, exY, exW, exH, 26);
  ctx.fill();
  ctx.strokeStyle = PRESS_PALETTE.brass;
  ctx.lineWidth = 1.6;
  ctx.stroke();

  ctx.fillStyle = PRESS_PALETTE.inkDeep;
  ctx.font = '800 17px Georgia, "Times New Roman", serif';
  ctx.fillText('EXAMPLE:   CAR  |  [PET]  |  ED   →   CARED  +  PET  (×3)', centerX, exY + exH / 2 + 1);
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

  const pair = getActiveCreasePair(state);

  // Backing parchment behind the interactive unfolded strip
  ctx.save();
  ctx.fillStyle = 'rgba(42, 27, 16, 0.14)';
  roundRectPath(ctx, layout.startX - 16, layout.stripY - 6, layout.totalW + 32, layout.tileH + 16, 10);
  ctx.fill();

  ctx.fillStyle = PRESS_PALETTE.paperBright;
  roundRectPath(ctx, layout.startX - 18, layout.stripY - 9, layout.totalW + 36, layout.tileH + 18, 10);
  ctx.fill();
  ctx.strokeStyle = PRESS_PALETTE.walnutMid;
  ctx.lineWidth = 2.4;
  ctx.stroke();
  ctx.restore();

  // Draw large woodblock letter tiles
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
      fontSize: strip.word.length >= 10 ? 46 : strip.word.length === 9 ? 52 : 58,
      showWeight: true,
    });
  }

  // Draw numbered vertical fold creases and pins
  paintCreaseGuides(ctx, layout, state);

  // Draw giant live bending 2.5D preview when 2 creases are active/hovered, or calm prompt
  if (pair) {
    const verdict = evaluateCreaseFold(strip.word, pair.leftCrease, pair.rightCrease);
    paintLiveBendPreview(ctx, layout, pair, verdict, state.twinStreak);
  } else {
    paintCalmIdlePrompt(ctx, layout, state, strip);
  }

  paintInkParticles(ctx, particles);
  ctx.restore();
  return layout;
}
