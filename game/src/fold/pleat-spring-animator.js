// Clamped-dt spring animation state for smooth 2.5D paper bending and stamp impressions.

export function createPleatAnimator() {
  return {
    foldProgress: 0,
    targetFold: 0,
    stampPulse: 0,
    shakePhase: 0,
    shakeIntensity: 0,
    elapsed: 0,
  };
}

export function triggerStampImpact(anim, isTwinSeam) {
  anim.foldProgress = 1;
  anim.targetFold = 1;
  anim.stampPulse = 1;
  anim.shakeIntensity = isTwinSeam ? 5.5 : 2.5;
  anim.shakePhase = 0;
}

export function snapAnimatorForShot(anim, foldProgress = 0, stampPulse = 0) {
  anim.foldProgress = foldProgress;
  anim.targetFold = foldProgress;
  anim.stampPulse = stampPulse;
  anim.shakeIntensity = 0;
  anim.shakePhase = 0;
}

export function stepPleatAnimator(anim, dtSeconds, targetFold) {
  const dt = Math.min(Math.max(dtSeconds, 0), 0.05);
  anim.elapsed += dt;
  anim.targetFold = targetFold;

  const rate = 1 - Math.exp(-13 * dt);
  anim.foldProgress += (anim.targetFold - anim.foldProgress) * rate;
  if (Math.abs(anim.targetFold - anim.foldProgress) < 0.002) {
    anim.foldProgress = anim.targetFold;
  }

  if (anim.stampPulse > 0) {
    anim.stampPulse = Math.max(0, anim.stampPulse - dt * 2.8);
  }
  if (anim.shakeIntensity > 0) {
    anim.shakePhase += dt * 42;
    anim.shakeIntensity = Math.max(0, anim.shakeIntensity - dt * 16);
  }
}
