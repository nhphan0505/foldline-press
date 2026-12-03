// Subtle vermilion & brass ink-mote particle bursts on stamp impact (deterministic in shot mode).

import { PRESS_PALETTE } from '../core/press-constants.js';

export function createInkParticleSystem() {
  return { motes: [] };
}

export function spawnStampMotes(system, cx, cy, isTwinSeam) {
  const count = isTwinSeam ? 26 : 12;
  for (let i = 0; i < count; i++) {
    const angle = (Math.PI * 2 * i) / count + ((i % 3) - 1) * 0.14;
    const speed = (isTwinSeam ? 110 : 65) + (i % 5) * 28;
    system.motes.push({
      x: cx,
      y: cy,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 35,
      size: 2.5 + (i % 4),
      life: 1,
      decay: 1.4 + (i % 3) * 0.35,
      color: i % 2 === 0
        ? (isTwinSeam ? PRESS_PALETTE.vermilion : PRESS_PALETTE.brass)
        : PRESS_PALETTE.brassBright,
    });
  }
}

export function seedDeterministicShotMotes(system, cx, cy) {
  system.motes.length = 0;
  const offsets = [
    [-190, -34, 4.5, 0.65, PRESS_PALETTE.vermilion],
    [-145, 22, 3.2, 0.55, PRESS_PALETTE.brass],
    [-112, -52, 3.8, 0.5, PRESS_PALETTE.brassBright],
    [138, -46, 4.2, 0.65, PRESS_PALETTE.vermilion],
    [182, 18, 3.5, 0.55, PRESS_PALETTE.brass],
    [118, 44, 3.0, 0.5, PRESS_PALETTE.vermilion],
    [-70, 56, 3.2, 0.48, PRESS_PALETTE.brassBright],
    [76, -58, 3.6, 0.58, PRESS_PALETTE.brass],
  ];
  for (const [dx, dy, size, life, color] of offsets) {
    system.motes.push({ x: cx + dx, y: cy + dy, vx: 0, vy: 0, size, life, decay: 0, color });
  }
}

export function stepInkParticles(system, dtSeconds) {
  const dt = Math.min(Math.max(dtSeconds, 0), 0.05);
  for (let i = system.motes.length - 1; i >= 0; i--) {
    const m = system.motes[i];
    if (m.decay === 0) continue;
    m.x += m.vx * dt;
    m.y += m.vy * dt;
    m.vy += 210 * dt;
    m.life -= m.decay * dt;
    if (m.life <= 0) system.motes.splice(i, 1);
  }
}

export function paintInkParticles(ctx, system) {
  ctx.save();
  for (const m of system.motes) {
    ctx.globalAlpha = Math.max(0, Math.min(1, m.life));
    ctx.fillStyle = m.color;
    ctx.beginPath();
    ctx.arc(m.x, m.y, m.size, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}
