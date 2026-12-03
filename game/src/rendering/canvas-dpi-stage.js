// High-DPI canvas scaling and logical coordinate conversion for the broadsheet desk stage.

import { STAGE_LOGICAL_HEIGHT, STAGE_LOGICAL_WIDTH } from '../core/press-constants.js';

export function createCanvasStage(canvasEl) {
  const ctx = canvasEl.getContext('2d');
  let dpr = 2;

  function syncResolution() {
    dpr = Math.max(1.5, Math.min(2.5, window.devicePixelRatio || 2));
    canvasEl.width = Math.round(STAGE_LOGICAL_WIDTH * dpr);
    canvasEl.height = Math.round(STAGE_LOGICAL_HEIGHT * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function clientToStage(clientX, clientY) {
    const rect = canvasEl.getBoundingClientRect();
    if (!rect.width || !rect.height) return { x: -1, y: -1 };
    return {
      x: ((clientX - rect.left) / rect.width) * STAGE_LOGICAL_WIDTH,
      y: ((clientY - rect.top) / rect.height) * STAGE_LOGICAL_HEIGHT,
    };
  }

  syncResolution();

  return {
    canvas: canvasEl,
    ctx,
    width: STAGE_LOGICAL_WIDTH,
    height: STAGE_LOGICAL_HEIGHT,
    syncResolution,
    clientToStage,
  };
}
