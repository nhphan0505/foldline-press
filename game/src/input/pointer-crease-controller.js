// Mouse click, hover, and drag-between-creases controller for the broadsheet strip canvas.

import { computeStripLayout, hitTestCrease } from '../fold/crease-geometry.js';
import { getCurrentStripEntry, selectCreaseOnStrip, setCreasePairDirect } from '../core/edition-state.js';

export function bindPointerCreaseControls(stage, state, hooks) {
  let dragStartCrease = null;
  let draggedToDifferent = false;

  function resolveCreaseFromEvent(event) {
    const strip = getCurrentStripEntry(state);
    const layout = computeStripLayout(strip.word.length);
    const pt = stage.clientToStage(event.clientX, event.clientY);
    return hitTestCrease(layout, pt.x, pt.y);
  }

  stage.canvas.addEventListener('pointermove', (event) => {
    if (state.activeScreen !== 'desk' || state.roundPhase !== 'selecting') {
      stage.canvas.style.cursor = 'default';
      return;
    }
    const crease = resolveCreaseFromEvent(event);
    stage.canvas.style.cursor = crease !== null ? 'pointer' : 'default';

    if (dragStartCrease !== null && crease !== null && crease !== dragStartCrease) {
      draggedToDifferent = true;
      if (state.secondCrease !== crease || state.pinnedCrease !== dragStartCrease) {
        setCreasePairDirect(state, dragStartCrease, crease);
        hooks.onCreaseHoverChanged();
      }
      return;
    }

    if (state.hoveredCrease !== crease) {
      state.hoveredCrease = crease;
      hooks.onCreaseHoverChanged();
    }
  });

  stage.canvas.addEventListener('pointerdown', (event) => {
    hooks.onUserGesture();
    if (state.activeScreen !== 'desk') return;
    if (state.roundPhase === 'stamped') {
      hooks.onAdvanceOrStamp();
      return;
    }
    const crease = resolveCreaseFromEvent(event);
    if (crease === null) return;
    dragStartCrease = crease;
    draggedToDifferent = false;
    selectCreaseOnStrip(state, crease);
    hooks.onCreaseSelected(crease);
  });

  window.addEventListener('pointerup', () => {
    if (dragStartCrease !== null && draggedToDifferent) {
      hooks.onDragFoldCompleted();
    }
    dragStartCrease = null;
    draggedToDifferent = false;
  });

  stage.canvas.addEventListener('pointerleave', () => {
    if (state.hoveredCrease !== null) {
      state.hoveredCrease = null;
      hooks.onCreaseHoverChanged();
    }
  });
}
