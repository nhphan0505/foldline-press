// Draws the live mid-move 2.5D bending paper preview with GIANT woodblock tiles so live moves read clearly even at 252x170px.

import { PRESS_PALETTE, STAGE_LOGICAL_WIDTH } from '../core/press-constants.js';
import { computeStampScore } from '../fold/score-arithmetic.js';
import { paintWoodblockTile, roundRectPath } from './woodblock-tile-painter.js';

export function paintLiveBendPreview(ctx, layout, pair, verdict, twinStreak = 0) {
  const centerX = STAGE_LOGICAL_WIDTH / 2;
  const accent = verdict.isTwinSeam
    ? PRESS_PALETTE.vermilion
    : verdict.canStamp
      ? PRESS_PALETTE.emerald
      : '#B3483A';

  // 1. Bracket under tucked middle letters on the main strip
  const leftCreaseObj = layout.creases[pair.leftCrease - 1];
  const rightCreaseObj = layout.creases[pair.rightCrease - 1];
  if (leftCreaseObj && rightCreaseObj) {
    ctx.save();
    ctx.strokeStyle = accent;
    ctx.lineWidth = 3;
    const spanY = layout.stripY + layout.tileH + 8;
    ctx.beginPath();
    ctx.moveTo(leftCreaseObj.x, spanY);
    ctx.lineTo(leftCreaseObj.x, spanY + 15);
    ctx.lineTo(rightCreaseObj.x, spanY + 15);
    ctx.lineTo(rightCreaseObj.x, spanY);
    ctx.stroke();

    const midX = (leftCreaseObj.x + rightCreaseObj.x) / 2;
    ctx.fillStyle = accent;
    ctx.beginPath();
    ctx.moveTo(midX - 8, spanY + 15);
    ctx.lineTo(midX + 8, spanY + 15);
    ctx.lineTo(midX, spanY + 26);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // 2. Live Joined Top Word in GIANT 58px Woodblock Tiles!
  const topWord = verdict.topWord;
  const leftLen = verdict.leftWing.length;
  const rightLen = verdict.rightWing.length;
  const tileW = topWord.length >= 7 ? 70 : topWord.length === 6 ? 76 : 84;
  const tileH = 94;
  const innerGap = 8;
  const seamGap = 18;
  const leftGroupW = leftLen * tileW + Math.max(0, leftLen - 1) * innerGap;
  const rightGroupW = rightLen * tileW + Math.max(0, rightLen - 1) * innerGap;
  const totalTopW = leftGroupW + seamGap + rightGroupW;
  const seamX = Math.round(centerX - totalTopW / 2 + leftGroupW + seamGap / 2);
  const topY = 212;
  const topLeftX = seamX - seamGap / 2 - leftGroupW;
  const topRightX = seamX + seamGap / 2;

  // Backing paper frame for live pinched word
  ctx.save();
  ctx.fillStyle = verdict.canStamp ? PRESS_PALETTE.paperBright : '#FDF3F1';
  roundRectPath(ctx, topLeftX - 14, topY - 7, totalTopW + 28, tileH + 14, 10);
  ctx.fill();
  ctx.strokeStyle = accent;
  ctx.lineWidth = 2.6;
  ctx.stroke();
  ctx.restore();

  const tileTone = verdict.canStamp ? 'joined_top' : 'invalid_top';
  const topFont = topWord.length >= 7 ? 48 : 58;
  for (let i = 0; i < leftLen; i++) {
    paintWoodblockTile(ctx, {
      x: topLeftX + i * (tileW + innerGap),
      y: topY,
      w: tileW,
      h: tileH,
      letter: verdict.leftWing[i],
      tone: tileTone,
      fontSize: topFont,
      showWeight: true,
    });
  }
  for (let j = 0; j < rightLen; j++) {
    paintWoodblockTile(ctx, {
      x: topRightX + j * (tileW + innerGap),
      y: topY,
      w: tileW,
      h: tileH,
      letter: verdict.rightWing[j],
      tone: tileTone,
      fontSize: topFont,
      showWeight: true,
    });
  }

  // Center live pinch seam
  ctx.save();
  ctx.strokeStyle = accent;
  ctx.lineWidth = 3.5;
  ctx.setLineDash([6, 4]);
  ctx.beginPath();
  ctx.moveTo(seamX, topY - 10);
  ctx.lineTo(seamX, topY + tileH + 10);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();

  // Single crisp live score pill to the right of the joined preview word (calm negative space on left!)
  const liveScore = verdict.canStamp ? computeStampScore(verdict, twinStreak) : null;
  if (STAGE_LOGICAL_WIDTH - (topLeftX + totalTopW + 14) >= 136) {
    ctx.save();
    const rx = Math.min(STAGE_LOGICAL_WIDTH - 78, topLeftX + totalTopW + 84);
    ctx.fillStyle = verdict.isTwinSeam ? PRESS_PALETTE.vermilion : verdict.canStamp ? PRESS_PALETTE.emerald : '#B3483A';
    roundRectPath(ctx, rx - 62, topY + 20, 124, 54, 9);
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '900 21px Georgia, "Times New Roman", serif';
    ctx.fillText(liveScore ? `+${liveScore.points}` : '✗', rx, topY + 38);
    ctx.font = '800 11px "Segoe UI", system-ui, sans-serif';
    ctx.fillText(
      verdict.isTwinSeam ? `★ ×${liveScore.seamMultiplier} READY` : verdict.canStamp ? '✓ VALID' : 'NOT A WORD',
      rx,
      topY + 58,
    );
    ctx.restore();
  }

  // 3. Live 2.5D Folded V-Pocket below the pinched Top Word!
  const tucked = verdict.tuckedWord;
  const pleatTopY = topY + tileH + 16;
  const pleatBottomY = 468;
  const pleatHalfTop = Math.min(240, Math.max(118, tucked.length * 40));
  const pleatHalfMid = pleatHalfTop + 34;

  ctx.save();
  ctx.beginPath();
  ctx.moveTo(seamX - pleatHalfTop * 0.7, pleatTopY);
  ctx.lineTo(seamX - pleatHalfMid, pleatTopY + 42);
  ctx.lineTo(seamX - pleatHalfTop + 16, pleatBottomY);
  ctx.lineTo(seamX + pleatHalfTop - 16, pleatBottomY);
  ctx.lineTo(seamX + pleatHalfMid, pleatTopY + 42);
  ctx.lineTo(seamX + pleatHalfTop * 0.7, pleatTopY);
  ctx.closePath();
  const vGrad = ctx.createLinearGradient(seamX - pleatHalfMid, pleatTopY, seamX + pleatHalfMid, pleatBottomY);
  vGrad.addColorStop(0, '#DFCEB1');
  vGrad.addColorStop(0.5, '#F5EAD6');
  vGrad.addColorStop(1, '#D4BF9C');
  ctx.fillStyle = vGrad;
  ctx.fill();
  ctx.strokeStyle = verdict.tuckedValid ? PRESS_PALETTE.vermilion : PRESS_PALETTE.walnutWarm;
  ctx.lineWidth = 2.2;
  ctx.stroke();
  ctx.restore();

  // Tucked letters inside V-pocket (up to 6 visible tiles cleanly)
  const showTuck = tucked.slice(0, 6);
  const tTileW = showTuck.length >= 5 ? 54 : 64;
  const tTileH = 68;
  const tGap = 8;
  const tTotalW = showTuck.length * tTileW + (showTuck.length - 1) * tGap;
  const tStartX = Math.round(seamX - tTotalW / 2);
  const tY = pleatTopY + 38;

  for (let k = 0; k < showTuck.length; k++) {
    paintWoodblockTile(ctx, {
      x: tStartX + k * (tTileW + tGap),
      y: tY,
      w: tTileW,
      h: tTileH,
      letter: showTuck[k],
      tone: verdict.tuckedValid ? 'tucked_pleat' : 'normal',
      fontSize: showTuck.length >= 5 ? 36 : 42,
      showWeight: false,
    });
  }

  // Bottom ribbon under live V-pocket
  const bText = verdict.isTwinSeam
    ? `★ TUCKED "${tucked}" SPELLS A WORD — ×${liveScore.seamMultiplier} ${liveScore.foldTierLabel} READY!`
    : verdict.tuckedValid
      ? `TUCKED "${tucked}" IS A WORD — FIX TOP WORD TO SCORE`
      : `TUCKED [${tucked}] · TUCK A 3+ WORD FOR ×3 / ×4 BONUS`;
  ctx.save();
  ctx.font = '800 14px "Segoe UI", system-ui, sans-serif';
  const bw = Math.min(580, ctx.measureText(bText).width + 32);
  const bh = 28;
  ctx.fillStyle = verdict.isTwinSeam ? PRESS_PALETTE.emerald : PRESS_PALETTE.paperRecessed;
  roundRectPath(ctx, seamX - bw / 2, pleatBottomY + 14, bw, bh, 14);
  ctx.fill();
  ctx.fillStyle = verdict.isTwinSeam ? '#FFFFFF' : PRESS_PALETTE.inkDeep;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(bText, seamX, pleatBottomY + 28.5);
  ctx.restore();
}
