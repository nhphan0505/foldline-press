// Deterministic Mulberry32 PRNG and daily broadsheet seed hashing.

export function createSeededRng(seedInput) {
  let state = (Number(seedInput) >>> 0) || 0x1920f01d;
  return function nextFloat() {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function hashSeedLabel(label) {
  const text = String(label || 'FOLDLINE');
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function getDailyEditionSeed(dateObj = new Date()) {
  const y = dateObj.getUTCFullYear();
  const m = String(dateObj.getUTCMonth() + 1).padStart(2, '0');
  const d = String(dateObj.getUTCDate()).padStart(2, '0');
  const tag = `${y}-${m}-${d}`;
  return { tag, seed: hashSeedLabel(`FOLDLINE-DAILY-${tag}`) };
}
