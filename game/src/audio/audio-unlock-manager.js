// Safe Web Audio AudioContext lifecycle manager unlocked strictly on user interaction.

export function createAudioUnlockManager() {
  let ctx = null;
  let muted = false;

  function ensureContext() {
    if (muted) return null;
    if (!ctx) {
      const AudioCtor = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtor) return null;
      ctx = new AudioCtor();
    }
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function setMuted(nextMuted) {
    muted = Boolean(nextMuted);
    return muted;
  }

  return {
    unlock: ensureContext,
    getContext: ensureContext,
    isMuted: () => muted,
    setMuted,
  };
}
