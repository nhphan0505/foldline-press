// Paints the signature 2.5D perspective folded V-pleat underneath the pinched broadsheet seam.

import { PRESS_PALETTE, STAGE_LOGICAL_WIDTH } from '../core/press-constants.js';
import { paintWoodblockTile, roundRectPath } from './woodblock-tile-painter.js';

export function paintStampedFoldWithPleat(ctx, stamp, anim) {
  const centerX = STAGE_LOGICAL_WIDTH / 2;
  const topWord = stamp.topWord;
  const leftLen = stamp.leftWing.length;
  const rightLen = stamp.rightWing.length;
  const tucked = stamp.tuckedWord;

  const tileW = topWord.length >= 7 ? 74 : 84;
  const tileH = 96;
  const innerGap = 8;
  const seamGap = 18;
  const leftGroupW = leftLen * tileW + Math.max(0, leftLen - 1) * innerGap;
  const rightGroupW = rightLen * tileW + Math.max(0, rightLen - 1) * innerGap;
  const totalTopW = leftGroupW + seamGap + rightGroupW;
  const seamX = Math.round(centerX - totalTopW / 2 + leftGroupW + seamGap / 2);
  const topY = 44;

  // 1. Original unfolded reference header line
  ctx.save();
  ctx.fillStyle = PRESS_PALETTE.inkMuted;
  ctx.font = '700 14px "Segoe UI", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const refLine = `ORIGINAL STRIP:   ${stamp.leftWing.split('').join(' · ')}   |   [ ${tucked.split('').join(' · ')} ]   |   ${stamp.rightWing.split('').join(' · ')}   (CREASES [${stamp.leftCrease}] & [${stamp.rightCrease}])`;
  ctx.fillText(refLine, centerX, 22);
  ctx.restore();

  // 2. Cast shadow on desk beneath the 2.5D V-pleat (with clean visual clearance under top strip)
  const pleatTopY = topY + tileH + 14;
  const pleatBottomY = 278;
  const pleatHalfTop = Math.min(235, Math.max(124, tucked.length * 42));
  const pleatHalfMid = pleatHalfTop + 44;

  ctx.save();
  const shadowGrad = ctx.createRadialGradient(seamX, pleatBottomY + 12, 24, seamX, pleatBottomY + 12, pleatHalfMid + 50);
  shadowGrad.addColorStop(0, 'rgba(42, 27, 16, 0.34)');
  shadowGrad.addColorStop(0.7, 'rgba(42, 27, 16, 0.14)');
  shadowGrad.addColorStop(1, 'rgba(42, 27, 16, 0)');
  ctx.fillStyle = shadowGrad;
  ctx.beginPath();
  ctx.ellipse(seamX, pleatBottomY + 10, pleatHalfMid + 36, 26, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // 3. 2.5D Drawn Folded V-Pleat Paper Geometry (left angled flap + right angled flap + fold crease spine)
  ctx.save();

  // Back recessed V-pocket
  ctx.beginPath();
  ctx.moveTo(seamX - pleatHalfTop * 0.65, pleatTopY);
  ctx.lineTo(seamX - pleatHalfMid, pleatTopY + 52);
  ctx.lineTo(seamX - pleatHalfTop + 12, pleatBottomY);
  ctx.lineTo(seamX + pleatHalfTop - 12, pleatBottomY);
  ctx.lineTo(seamX + pleatHalfMid, pleatTopY + 52);
  ctx.lineTo(seamX + pleatHalfTop * 0.65, pleatTopY);
  ctx.closePath();
  ctx.fillStyle = '#C9B38F';
  ctx.fill();
  ctx.strokeStyle = PRESS_PALETTE.walnutMid;
  ctx.lineWidth = 2;
  ctx.stroke();

  // Left angled paper slope descending into V-trough
  const leftGrad = ctx.createLinearGradient(seamX - pleatHalfMid, pleatTopY, seamX, pleatBottomY);
  leftGrad.addColorStop(0, '#D4BE9B');
  leftGrad.addColorStop(0.55, '#EFE2C9');
  leftGrad.addColorStop(1, '#DFCDAE');
  ctx.beginPath();
  ctx.moveTo(seamX - 6, pleatTopY);
  ctx.lineTo(seamX - pleatHalfMid + 6, pleatTopY + 46);
  ctx.lineTo(seamX - pleatHalfTop + 18, pleatBottomY);
  ctx.lineTo(seamX, pleatBottomY);
  ctx.closePath();
  ctx.fillStyle = leftGrad;
  ctx.fill();
  ctx.strokeStyle = 'rgba(58, 38, 24, 0.55)';
  ctx.lineWidth = 1.6;
  ctx.stroke();

  // Right angled paper slope descending into V-trough
  const rightGrad = ctx.createLinearGradient(seamX, pleatTopY, seamX + pleatHalfMid, pleatBottomY);
  rightGrad.addColorStop(0, '#DFCDAE');
  rightGrad.addColorStop(0.5, '#E8D8BC');
  rightGrad.addColorStop(1, '#CBB38C');
  ctx.beginPath();
  ctx.moveTo(seamX + 6, pleatTopY);
  ctx.lineTo(seamX + pleatHalfMid - 6, pleatTopY + 46);
  ctx.lineTo(seamX + pleatHalfTop - 18, pleatBottomY);
  ctx.lineTo(seamX, pleatBottomY);
  ctx.closePath();
  ctx.fillStyle = rightGrad;
  ctx.fill();
  ctx.strokeStyle = 'rgba(58, 38, 24, 0.55)';
  ctx.lineWidth = 1.6;
  ctx.stroke();

  // Center fold-valley crease line down the V-pleat
  ctx.strokeStyle = 'rgba(58, 38, 24, 0.45)';
  ctx.lineWidth = 2;
  ctx.setLineDash([5, 4]);
  ctx.beginPath();
  ctx.moveTo(seamX, pleatTopY + 6);
  ctx.lineTo(seamX, pleatBottomY - 2);
  ctx.stroke();
  ctx.setLineDash([]);

  // Crisp 2.5D top-edge hinge shadow under the joined strip lip
  const lipGrad = ctx.createLinearGradient(0, pleatTopY, 0, pleatTopY + 26);
  lipGrad.addColorStop(0, 'rgba(42, 27, 16, 0.34)');
  lipGrad.addColorStop(1, 'rgba(42, 27, 16, 0)');
  ctx.fillStyle = lipGrad;
  ctx.beginPath();
  ctx.moveTo(seamX - pleatHalfTop * 0.72, pleatTopY);
  ctx.lineTo(seamX - pleatHalfMid * 0.94, pleatTopY + 26);
  ctx.lineTo(seamX + pleatHalfMid * 0.94, pleatTopY + 26);
  ctx.lineTo(seamX + pleatHalfTop * 0.72, pleatTopY);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // 4. Tucked word woodblock letters sitting visibly inside the 2.5D V-pleat
  const tuckTileW = tucked.length >= 5 ? 56 : 64;
  const tuckTileH = 66;
  const tuckGap = 10;
  const tuckTotalW = tucked.length * tuckTileW + (tucked.length - 1) * tuckGap;
  const tuckStartX = Math.round(seamX - tuckTotalW / 2);
  const tuckY = pleatTopY + 38;

  for (let k = 0; k < tucked.length; k++) {
    paintWoodblockTile(ctx, {
      x: tuckStartX + k * (tuckTileW + tuckGap),
      y: tuckY,
      w: tuckTileW,
      h: tuckTileH,
      letter: tucked[k],
      tone: 'tucked_pleat',
      fontSize: 38,
      showWeight: false,
    });
  }

  // Tucked pleat verification ribbon right along the base of the V-pleat
  const ribbonText = stamp.isTwinSeam
    ? `★ TUCKED PLEAT: "${tucked}" ✓ REAL ${tucked.length}-LETTER WORD  ·  TWIN-SEAM ×3 BONUS!`
    : `TUCKED PLEAT: "${tucked}" (NOT A 3+ WORD  ·  STANDARD ×1 STAMP)`;
  ctx.save();
  ctx.font = '800 14px "Segoe UI", system-ui, sans-serif';
  const rTextW = ctx.measureText(ribbonText).width;
  const ribbonW = Math.min(720, rTextW + 36);
  const ribbonH = 30;
  const rx = Math.round(seamX - ribbonW / 2);
  const ry = pleatBottomY + 14;
  ctx.fillStyle = stamp.isTwinSeam ? PRESS_PALETTE.emerald : PRESS_PALETTE.paperRecessed;
  roundRectPath(ctx, rx, ry, ribbonW, ribbonH, 6);
  ctx.fill();
  ctx.strokeStyle = stamp.isTwinSeam ? PRESS_PALETTE.emeraldDark : PRESS_PALETTE.brass;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = stamp.isTwinSeam ? '#FFFFFF' : PRESS_PALETTE.inkDeep;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(ribbonText, seamX, ry + ribbonH / 2 + 0.5);
  ctx.restore();

  // 5. Joined Top Broadsheet Strip pinched flush over the V-pleat
  const topLeftX = seamX - seamGap / 2 - leftGroupW;
  const topRightX = seamX + seamGap / 2;

  // Backing paper ribbon under top strip
  ctx.save();
  ctx.fillStyle = 'rgba(42, 27, 16, 0.24)';
  roundRectPath(ctx, topLeftX - 14, topY - 4, totalTopW + 28, tileH + 14, 10);
  ctx.fill();

  ctx.fillStyle = PRESS_PALETTE.paperCream;
  roundRectPath(ctx, topLeftX - 16, topY - 8, totalTopW + 32, tileH + 16, 10);
  ctx.fill();
  ctx.strokeStyle = PRESS_PALETTE.walnutMid;
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.restore();

  for (let i = 0; i < leftLen; i++) {
    paintWoodblockTile(ctx, {
      x: topLeftX + i * (tileW + innerGap),
      y: topY,
      w: tileW,
      h: tileH,
      letter: stamp.leftWing[i],
      tone: 'joined_top',
      fontSize: 56,
      showWeight: true,
    });
  }

  for (let j = 0; j < rightLen; j++) {
    paintWoodblockTile(ctx, {
      x: topRightX + j * (tileW + innerGap),
      y: topY,
      w: tileW,
      h: tileH,
      letter: stamp.rightWing[j],
      tone: 'joined_top',
      fontSize: 56,
      showWeight: true,
    });
  }

  // Prominent stitched vermilion & brass center fold seam
  ctx.save();
  ctx.strokeStyle = stamp.isTwinSeam ? PRESS_PALETTE.vermilion : PRESS_PALETTE.brass;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(seamX - 3, topY - 12);
  ctx.lineTo(seamX - 3, topY + tileH + 14);
  ctx.moveTo(seamX + 3, topY - 12);
  ctx.lineTo(seamX + 3, topY + tileH + 14);
  ctx.stroke();

  // Brass pinch clasp dot at bottom of seam
  ctx.fillStyle = PRESS_PALETTE.brassBright;
  ctx.beginPath();
  ctx.arc(seamX, topY + tileH + 10, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = PRESS_PALETTE.walnutDark;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.restore();

  return {
    topLeftX: topLeftX - 16,
    topRightX: topLeftX + totalTopW + 16,
    topCenterY: topY + tileH / 2,
    seamX,
    pulseScale: 1 + (anim?.stampPulse || 0) * 0.08,
  };
}
