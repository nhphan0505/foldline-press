// Procedural Web Audio synthesizer: crisp paper crease rustle, woodblock stamp thud, and brass Twin-Seam chime.

export function createPaperAndStampSynth(audioManager) {
  function playPaperCrease(pitchShift = 0) {
    const ctx = audioManager.getContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const duration = 0.065;
    const sampleCount = Math.floor(ctx.sampleRate * duration);
    const buf = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
    const ch = buf.getChannelData(0);
    for (let i = 0; i < sampleCount; i++) {
      const env = Math.sin((i / sampleCount) * Math.PI);
      ch[i] = (Math.random() * 2 - 1) * env * 0.28;
    }

    const src = ctx.createBufferSource();
    src.buffer = buf;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1650 + pitchShift * 140, now);
    filter.Q.setValueAtTime(1.8, now);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.22, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    src.start(now);
  }

  function playStampImpact(isTwinSeam) {
    const ctx = audioManager.getContext();
    if (!ctx) return;

    const now = ctx.currentTime;

    // Tactile wooden press thud
    const thud = ctx.createOscillator();
    const thudGain = ctx.createGain();
    thud.type = 'triangle';
    thud.frequency.setValueAtTime(isTwinSeam ? 156 : 132, now);
    thud.frequency.exponentialRampToValueAtTime(48, now + 0.13);
    thudGain.gain.setValueAtTime(0.32, now);
    thudGain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
    thud.connect(thudGain);
    thudGain.connect(ctx.destination);
    thud.start(now);
    thud.stop(now + 0.16);

    // Warm brass triad bell for Twin-Seam x3
    const notes = isTwinSeam ? [523.25, 659.25, 783.99, 1046.5] : [440, 554.37];
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const t0 = now + idx * 0.045;
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t0);
      gain.gain.setValueAtTime(0.001, t0);
      gain.gain.linearRampToValueAtTime(isTwinSeam ? 0.13 : 0.08, t0 + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, t0 + (isTwinSeam ? 0.42 : 0.22));
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t0);
      osc.stop(t0 + 0.45);
    });
  }

  function playInvalidTap() {
    const ctx = audioManager.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(160, now);
    osc.frequency.exponentialRampToValueAtTime(110, now + 0.11);
    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.13);
  }

  return {
    playPaperCrease,
    playStampImpact,
    playInvalidTap,
  };
}
