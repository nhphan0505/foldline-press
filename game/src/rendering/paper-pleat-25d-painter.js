// Paints BOTH the Unfolded Starting Strip (42px tiles) AND the Giant Folded Word + 2.5D V-Pocket (68px tiles)
// simultaneously on the 908x532 Hero Paper Stage so any viewer grasps the fold in 1 second.

import { PRESS_PALETTE, STAGE_LOGICAL_WIDTH } from '../core/press-constants.js';
import { paintWoodblockTile, roundRectPath } from './woodblock-tile-painter.js';

function drawCreasePin(ctx, x, topY, creaseIndex, color) {
  const w = 44;
  const h = 22;
  ctx.save();
  ctx.fillStyle = color;
  roundRectPath(ctx, x - w / 2, topY, w, h, 5);
  ctx.fill();
  ctx.strokeStyle = PRESS_PALETTE.inkDeep;
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // Pointer triangle
  ctx.beginPath();
  ctx.moveTo(x - 6, topY + h);
  ctx.lineTo(x + 6, topY + h);
  ctx.lineTo(x, topY + h + 7);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#FFFFFF';
  ctx.font = '900 12px "Segoe UI", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(`▼ ${creaseIndex}`, x, topY + h / 2 + 0.5);
  ctx.restore();
}

export function paintStampedFoldWithPleat(ctx, stamp, anim) {
  const centerX = STAGE_LOGICAL_WIDTH / 2;
  const fullWord = stamp.stripWord;
  const topWord = stamp.topWord;
  const leftLen = stamp.leftWing.length;
  const rightLen = stamp.rightWing.length;
  const tucked = stamp.tuckedWord;
  const accentColor = stamp.isTwinSeam ? PRESS_PALETTE.vermilion : PRESS_PALETTE.brass;

  // 1. UPPER RIBBON: Full Unfolded Starting Strip in crisp 42px woodblock tiles!
  const uCount = fullWord.length;
  const uTileW = uCount >= 10 ? 58 : uCount === 9 ? 64 : 68;
  const uTileH = 74;
  const uGap = uCount >= 10 ? 11 : 14;
  const uTotalW = uCount * uTileW + (uCount - 1) * uGap;
  const uStartX = Math.round(centerX - uTotalW / 2);
  const uY = 44;

  // Backing strip parchment for upper ribbon
  ctx.save();
  ctx.fillStyle = 'rgba(58, 38, 24, 0.10)';
  roundRectPath(ctx, uStartX - 14, uY - 5, uTotalW + 28, uTileH + 14, 9);
  ctx.fill();
  ctx.fillStyle = PRESS_PALETTE.paperBright;
  roundRectPath(ctx, uStartX - 16, uY - 7, uTotalW + 32, uTileH + 14, 9);
  ctx.fill();
  ctx.strokeStyle = PRESS_PALETTE.paperEdge;
  ctx.lineWidth = 1.8;
  ctx.stroke();
  ctx.restore();

  let leftCreaseX = centerX - 60;
  let rightCreaseX = centerX + 60;

  for (let i = 0; i < uCount; i++) {
    const tx = uStartX + i * (uTileW + uGap);
    const inFold = i >= stamp.leftCrease && i < stamp.rightCrease;
    paintWoodblockTile(ctx, {
      x: tx,
      y: uY,
      w: uTileW,
      h: uTileH,
      letter: fullWord[i],
      tone: inFold ? 'tuck_pending' : 'normal',
      fontSize: uCount >= 10 ? 36 : 42,
      showWeight: false,
    });
    if (i + 1 === stamp.leftCrease) leftCreaseX = tx + uTileW + uGap / 2;
    if (i + 1 === stamp.rightCrease) rightCreaseX = tx + uTileW + uGap / 2;
  }

  // Crease cut lines + bold crease pins ▼3 and ▼6 on Upper Ribbon
  ctx.save();
  ctx.strokeStyle = accentColor;
  ctx.lineWidth = 3.2;
  ctx.setLineDash([6, 4]);
  for (const cx of [leftCreaseX, rightCreaseX]) {
    ctx.beginPath();
    ctx.moveTo(cx, uY - 8);
    ctx.lineTo(cx, uY + uTileH + 10);
    ctx.stroke();
  }
  ctx.setLineDash([]);
  ctx.restore();

  drawCreasePin(ctx, leftCreaseX, 12, stamp.leftCrease, PRESS_PALETTE.brass);
  drawCreasePin(ctx, rightCreaseX, 12, stamp.rightCrease, accentColor);

  // 2. STAMPED TOP WORD GEOMETRY (Giant 76px Emerald Woodblock Tiles with calm open margins!)
  const tileW = topWord.length >= 7 ? 84 : topWord.length === 6 ? 94 : 104;
  const tileH = 116;
  const innerGap = 10;
  const seamGap = 22;
  const leftGroupW = leftLen * tileW + Math.max(0, leftLen - 1) * innerGap;
  const rightGroupW = rightLen * tileW + Math.max(0, rightLen - 1) * innerGap;
  const totalTopW = leftGroupW + seamGap + rightGroupW;
  const seamX = Math.round(centerX - totalTopW / 2 + leftGroupW + seamGap / 2);
  const topY = 174;

  // Clean 2.5D paper-fold funnel & convergence arrows from Upper Ribbon -> Stamped Stage
  ctx.save();
  const funnelGrad = ctx.createLinearGradient(0, uY + uTileH + 6, 0, topY - 8);
  funnelGrad.addColorStop(0, 'rgba(200, 50, 40, 0.16)');
  funnelGrad.addColorStop(1, 'rgba(181, 132, 40, 0.05)');
  ctx.fillStyle = funnelGrad;
  ctx.beginPath();
  ctx.moveTo(leftCreaseX, uY + uTileH + 6);
  ctx.lineTo(rightCreaseX, uY + uTileH + 6);
  ctx.lineTo(seamX + 26, topY - 8);
  ctx.lineTo(seamX - 26, topY - 8);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = accentColor;
  ctx.lineWidth = 2.2;
  ctx.setLineDash([5, 4]);
  ctx.beginPath();
  ctx.moveTo(leftCreaseX, uY + uTileH + 6);
  ctx.lineTo(seamX - 6, topY - 10);
  ctx.moveTo(rightCreaseX, uY + uTileH + 6);
  ctx.lineTo(seamX + 6, topY - 10);
  ctx.stroke();
  ctx.setLineDash([]);

  // Center fold action pill
  const pillLabel = `FOLD [${tucked}] UNDER  ↓`;
  ctx.font = '800 12.5px "Segoe UI", system-ui, sans-serif';
  const pw = ctx.measureText(pillLabel).width + 24;
  const py = 138;
  ctx.fillStyle = PRESS_PALETTE.paperBright;
  roundRectPath(ctx, centerX - pw / 2, py, pw, 24, 12);
  ctx.fill();
  ctx.strokeStyle = accentColor;
  ctx.lineWidth = 1.8;
  ctx.stroke();
  ctx.fillStyle = accentColor;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(pillLabel, centerX, py + 12.5);
  ctx.restore();

  // 3. 2.5D FOLDED V-POCKET TUCKED CLEANLY BENEATH THE SEAM
  const pleatTopY = topY + tileH + 16;
  const pleatBottomY = 468;
  const pleatHalfTop = Math.min(220, Math.max(122, tucked.length * 42));
  const pleatHalfMid = pleatHalfTop + 38;

  // Soft cast shadow under V-pocket
  ctx.save();
  const shadowGrad = ctx.createRadialGradient(seamX, pleatBottomY + 8, 20, seamX, pleatBottomY + 8, pleatHalfMid + 44);
  shadowGrad.addColorStop(0, 'rgba(42, 27, 16, 0.28)');
  shadowGrad.addColorStop(0.7, 'rgba(42, 27, 16, 0.10)');
  shadowGrad.addColorStop(1, 'rgba(42, 27, 16, 0)');
  ctx.fillStyle = shadowGrad;
  ctx.beginPath();
  ctx.ellipse(seamX, pleatBottomY + 8, pleatHalfMid + 28, 22, 0, 0, Math.PI * 2);
  ctx.fill();

  // Back recessed V-pocket
  ctx.beginPath();
  ctx.moveTo(seamX - pleatHalfTop * 0.65, pleatTopY);
  ctx.lineTo(seamX - pleatHalfMid, pleatTopY + 46);
  ctx.lineTo(seamX - pleatHalfTop + 14, pleatBottomY);
  ctx.lineTo(seamX + pleatHalfTop - 14, pleatBottomY);
  ctx.lineTo(seamX + pleatHalfMid, pleatTopY + 46);
  ctx.lineTo(seamX + pleatHalfTop * 0.65, pleatTopY);
  ctx.closePath();
  ctx.fillStyle = '#CCB692';
  ctx.fill();
  ctx.strokeStyle = PRESS_PALETTE.walnutMid;
  ctx.lineWidth = 2;
  ctx.stroke();

  // Left + Right V-pleat slopes
  const leftGrad = ctx.createLinearGradient(seamX - pleatHalfMid, pleatTopY, seamX, pleatBottomY);
  leftGrad.addColorStop(0, '#D7C19E');
  leftGrad.addColorStop(0.6, '#F2E6CE');
  leftGrad.addColorStop(1, '#E2D0B2');
  ctx.beginPath();
  ctx.moveTo(seamX - 6, pleatTopY);
  ctx.lineTo(seamX - pleatHalfMid + 6, pleatTopY + 42);
  ctx.lineTo(seamX - pleatHalfTop + 18, pleatBottomY);
  ctx.lineTo(seamX, pleatBottomY);
  ctx.closePath();
  ctx.fillStyle = leftGrad;
  ctx.fill();
  ctx.strokeStyle = 'rgba(58, 38, 24, 0.5)';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  const rightGrad = ctx.createLinearGradient(seamX, pleatTopY, seamX + pleatHalfMid, pleatBottomY);
  rightGrad.addColorStop(0, '#E2D0B2');
  rightGrad.addColorStop(0.5, '#EBDCC0');
  rightGrad.addColorStop(1, '#CEB790');
  ctx.beginPath();
  ctx.moveTo(seamX + 6, pleatTopY);
  ctx.lineTo(seamX + pleatHalfMid - 6, pleatTopY + 42);
  ctx.lineTo(seamX + pleatHalfTop - 18, pleatBottomY);
  ctx.lineTo(seamX, pleatBottomY);
  ctx.closePath();
  ctx.fillStyle = rightGrad;
  ctx.fill();
  ctx.stroke();

  // Valley crease line
  ctx.strokeStyle = 'rgba(58, 38, 24, 0.42)';
  ctx.lineWidth = 2;
  ctx.setLineDash([5, 4]);
  ctx.beginPath();
  ctx.moveTo(seamX, pleatTopY + 6);
  ctx.lineTo(seamX, pleatBottomY - 4);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();

  // Tucked word tiles inside the 2.5D V-pocket (46px bold glyphs!)
  const tuckTileW = tucked.length >= 5 ? 58 : 68;
  const tuckTileH = 74;
  const tuckGap = 10;
  const tuckTotalW = tucked.length * tuckTileW + (tucked.length - 1) * tuckGap;
  const tuckStartX = Math.round(seamX - tuckTotalW / 2);
  const tuckY = pleatTopY + 40;

  for (let k = 0; k < tucked.length; k++) {
    paintWoodblockTile(ctx, {
      x: tuckStartX + k * (tuckTileW + tuckGap),
      y: tuckY,
      w: tuckTileW,
      h: tuckTileH,
      letter: tucked[k],
      tone: 'tucked_pleat',
      fontSize: tucked.length >= 5 ? 38 : 44,
      showWeight: false,
    });
  }

  // Crisp compact bonus tag below V-pocket
  const m = stamp.scoring.seamMultiplier;
  const ribbonText = stamp.isTwinSeam
    ? `★ BONUS WORD "${tucked}" · ×${m}`
    : `TUCKED "${tucked}" · ×1`;
  ctx.save();
  ctx.font = '900 15px "Segoe UI", system-ui, sans-serif';
  const rW = Math.min(340, ctx.measureText(ribbonText).width + 32);
  const rH = 30;
  const rx = Math.round(seamX - rW / 2);
  const ry = pleatBottomY + 13;
  ctx.fillStyle = stamp.isTwinSeam ? PRESS_PALETTE.vermilion : PRESS_PALETTE.paperRecessed;
  roundRectPath(ctx, rx, ry, rW, rH, 15);
  ctx.fill();
  ctx.fillStyle = stamp.isTwinSeam ? '#FFFFFF' : PRESS_PALETTE.inkDeep;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(ribbonText, seamX, ry + rH / 2 + 0.5);
  ctx.restore();

  // 4. GIANT STAMPED TOP WORD TILES (74px bold woodblock type!)
  const topLeftX = seamX - seamGap / 2 - leftGroupW;
  const topRightX = seamX + seamGap / 2;

  ctx.save();
  ctx.fillStyle = 'rgba(42, 27, 16, 0.18)';
  roundRectPath(ctx, topLeftX - 14, topY - 4, totalTopW + 28, tileH + 14, 10);
  ctx.fill();
  ctx.fillStyle = PRESS_PALETTE.paperBright;
  roundRectPath(ctx, topLeftX - 16, topY - 8, totalTopW + 32, tileH + 16, 10);
  ctx.fill();
  ctx.strokeStyle = PRESS_PALETTE.emerald;
  ctx.lineWidth = 2.8;
  ctx.stroke();
  ctx.restore();

  const topFont = topWord.length >= 7 ? 60 : 74;
  for (let i = 0; i < leftLen; i++) {
    paintWoodblockTile(ctx, {
      x: topLeftX + i * (tileW + innerGap),
      y: topY,
      w: tileW,
      h: tileH,
      letter: stamp.leftWing[i],
      tone: 'joined_top',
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
      letter: stamp.rightWing[j],
      tone: 'joined_top',
      fontSize: topFont,
      showWeight: true,
    });
  }

  // Double vermilion center fold seam + brass clasp rivet
  ctx.save();
  ctx.strokeStyle = accentColor;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(seamX - 3, topY - 12);
  ctx.lineTo(seamX - 3, topY + tileH + 14);
  ctx.moveTo(seamX + 3, topY - 12);
  ctx.lineTo(seamX + 3, topY + tileH + 14);
  ctx.stroke();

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
