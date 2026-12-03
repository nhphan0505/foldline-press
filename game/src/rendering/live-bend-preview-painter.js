// Draws the live mid-move bending paper preview below the strip when 2 creases are pinned/hovered.

import { PRESS_PALETTE, STAGE_LOGICAL_WIDTH } from '../core/press-constants.js';
import { roundRectPath } from './woodblock-tile-painter.js';

export function paintLiveBendPreview(ctx, layout, pair, verdict) {
  const centerX = STAGE_LOGICAL_WIDTH / 2;
  const previewTop = layout.stripY + layout.tileH + 34;

  // Highlight tucked span on the main strip with a warm brass/vermilion bracket
  const leftCreaseObj = layout.creases[pair.leftCrease - 1];
  const rightCreaseObj = layout.creases[pair.rightCrease - 1];
  if (leftCreaseObj && rightCreaseObj) {
    ctx.save();
    ctx.strokeStyle = verdict.isTwinSeam ? PRESS_PALETTE.vermilion : PRESS_PALETTE.brass;
    ctx.lineWidth = 2.5;
    const spanY = layout.stripY + layout.tileH + 6;
    ctx.beginPath();
    ctx.moveTo(leftCreaseObj.x, spanY);
    ctx.lineTo(leftCreaseObj.x, spanY + 16);
    ctx.lineTo(rightCreaseObj.x, spanY + 16);
    ctx.lineTo(rightCreaseObj.x, spanY);
    ctx.stroke();

    // Downward fold pointer triangle from middle of tucked bracket
    const midX = (leftCreaseObj.x + rightCreaseObj.x) / 2;
    ctx.fillStyle = verdict.isTwinSeam ? PRESS_PALETTE.vermilion : PRESS_PALETTE.brass;
    ctx.beginPath();
    ctx.moveTo(midX - 7, spanY + 16);
    ctx.lineTo(midX + 7, spanY + 16);
    ctx.lineTo(midX, spanY + 26);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // Live bending 2.5D preview card
  const boxW = 920;
  const boxH = 122;
  const bx = Math.round(centerX - boxW / 2);
  const by = previewTop;

  ctx.save();
  ctx.fillStyle = verdict.isTwinSeam
    ? '#FBF5EC'
    : verdict.canStamp
      ? '#F6FBF8'
      : '#FDF3F1';
  roundRectPath(ctx, bx, by, boxW, boxH, 10);
  ctx.fill();
  ctx.strokeStyle = verdict.isTwinSeam
    ? PRESS_PALETTE.vermilion
    : verdict.canStamp
      ? PRESS_PALETTE.emerald
      : '#B35548';
  ctx.lineWidth = 2.4;
  ctx.stroke();

  // Left section: Live Top Word pinch diagram
  const leftCenter = bx + 235;
  ctx.fillStyle = PRESS_PALETTE.inkFaint;
  ctx.font = '800 11px "Segoe UI", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('LIVE PINCHED TOP WORD', leftCenter, by + 20);

  // Drawn pinched paper pill with center seam
  const pillW = 350;
  const pillH = 54;
  const pillX = leftCenter - pillW / 2;
  const pillY = by + 32;
  ctx.fillStyle = PRESS_PALETTE.paperBright;
  roundRectPath(ctx, pillX, pillY, pillW, pillH, 8);
  ctx.fill();
  ctx.strokeStyle = verdict.topValid ? PRESS_PALETTE.emerald : '#B35548';
  ctx.lineWidth = 2.4;
  ctx.stroke();

  ctx.fillStyle = PRESS_PALETTE.inkDeep;
  ctx.font = '900 32px Georgia, "Times New Roman", serif';
  ctx.textBaseline = 'middle';
  ctx.fillText(`${verdict.leftWing} ‖ ${verdict.rightWing}  →  ${verdict.topWord}`, leftCenter, pillY + pillH / 2 + 1);

  ctx.fillStyle = verdict.topValid ? PRESS_PALETTE.emeraldDark : PRESS_PALETTE.vermilionDark;
  ctx.font = '800 13px "Segoe UI", system-ui, sans-serif';
  ctx.fillText(
    verdict.topValid
      ? `✓ VALID WORD (${verdict.topBase} BASE PTS)`
      : `✗ NOT IN LEXICON`,
    leftCenter,
    by + 105,
  );

  // Center folding V-arrow
  const midCenter = bx + 462;
  ctx.fillStyle = PRESS_PALETTE.brass;
  ctx.font = '900 22px "Segoe UI", system-ui, sans-serif';
  ctx.fillText('+', midCenter, by + 60);

  // Right section: Live 2.5D V-trough dipping underneath
  const rightCenter = bx + 690;
  ctx.fillStyle = PRESS_PALETTE.inkFaint;
  ctx.font = '800 11px "Segoe UI", system-ui, sans-serif';
  ctx.fillText('TUCKED UNDERNEATH (2.5D V-PLEAT)', rightCenter, by + 20);

  // Perspective folded V-trough polygon
  const vtW = 330;
  const vtTopY = by + 32;
  const vtBotY = by + 86;
  ctx.beginPath();
  ctx.moveTo(rightCenter - vtW / 2, vtTopY);
  ctx.lineTo(rightCenter - vtW / 2 + 26, vtBotY);
  ctx.lineTo(rightCenter + vtW / 2 - 26, vtBotY);
  ctx.lineTo(rightCenter + vtW / 2, vtTopY);
  ctx.closePath();
  const troughGrad = ctx.createLinearGradient(rightCenter - vtW / 2, vtTopY, rightCenter + vtW / 2, vtBotY);
  troughGrad.addColorStop(0, '#E3D3B6');
  troughGrad.addColorStop(0.5, '#F5E9D3');
  troughGrad.addColorStop(1, '#D3BE9B');
  ctx.fillStyle = troughGrad;
  ctx.fill();
  ctx.strokeStyle = verdict.tuckedValid ? PRESS_PALETTE.vermilion : PRESS_PALETTE.walnutWarm;
  ctx.lineWidth = 2.2;
  ctx.stroke();

  ctx.fillStyle = PRESS_PALETTE.inkDeep;
  ctx.font = '900 30px Georgia, "Times New Roman", serif';
  ctx.fillText(`[ ${verdict.tuckedWord.split('').join(' · ')} ]`, rightCenter, vtTopY + 29);

  ctx.fillStyle = verdict.isTwinSeam
    ? PRESS_PALETTE.vermilion
    : verdict.tuckedValid
      ? PRESS_PALETTE.emeraldDark
      : PRESS_PALETTE.inkFaint;
  ctx.font = '800 13px "Segoe UI", system-ui, sans-serif';
  ctx.fillText(
    verdict.isTwinSeam
      ? `★ TWIN-SEAM ×3 READY! PRESS ENTER TO STAMP`
      : verdict.tuckedValid
        ? `✓ VALID SEAM WORD (FIX TOP WORD TO SCORE)`
        : `TUCK A 3+ REAL WORD FOR ×3 BONUS`,
    rightCenter,
    by + 105,
  );

  ctx.restore();
}
