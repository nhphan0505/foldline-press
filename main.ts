// FOLDLINE deterministic static-bundle emitter for Node 22 (standard library only).
// Copies game/ and screenshots/ into MAKEFUN_OUTPUT_DIR (or /output) with readable modes
// and emits canonical dossier.json via the vendored game dossier library.

import {
  chmodSync,
  existsSync,
  lstatSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  writeFileSync,
} from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const REPO_ROOT = fileURLToPath(new URL('.', import.meta.url));
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const GATE_CAPS: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function ensureReadableDir(dirPath: string): void {
  mkdirSync(dirPath, { recursive: true, mode: 0o755 });
  try {
    chmodSync(dirPath, 0o755);
  } catch {
    // Ignore permission errors on mount-point roots or Windows filesystems.
  }
}

function copyTreeReadable(srcDir: string, dstDir: string): void {
  ensureReadableDir(dstDir);
  const entries = readdirSync(srcDir, { withFileTypes: true }).sort((a, b) =>
    a.name.localeCompare(b.name),
  );

  for (const entry of entries) {
    if (entry.name.startsWith('.')) continue;
    const srcPath = join(srcDir, entry.name);
    const dstPath = join(dstDir, entry.name);
    const st = lstatSync(srcPath);

    if (st.isDirectory()) {
      copyTreeReadable(srcPath, dstPath);
    } else if (st.isFile()) {
      const bytes = readFileSync(srcPath);
      writeFileSync(dstPath, bytes, { mode: 0o644 });
      try {
        chmodSync(dstPath, 0o644);
      } catch {
        // Windows filesystem fallback.
      }
    }
  }
}

function main(): void {
  if (!existsSync(OUTPUT_DIR)) {
    mkdirSync(OUTPUT_DIR, { recursive: true, mode: 0o755 });
  }

  copyTreeReadable(join(REPO_ROOT, 'game'), join(OUTPUT_DIR, 'game'));

  const shotsSrc = join(REPO_ROOT, 'screenshots');
  const shotsDst = join(OUTPUT_DIR, 'screenshots');
  if (existsSync(shotsSrc)) {
    copyTreeReadable(shotsSrc, shotsDst);
  } else {
    ensureReadableDir(shotsDst);
  }

  try {
    const dossierBytes = buildDossier(OUTPUT_DIR, GATE_CAPS);
    const dossierPath = join(OUTPUT_DIR, 'dossier.json');
    writeFileSync(dossierPath, dossierBytes, { mode: 0o644 });
    try {
      chmodSync(dossierPath, 0o644);
    } catch {
      // Windows filesystem fallback.
    }
  } catch (err) {
    if (err instanceof DossierError) {
      console.error(`FOLDLINE dossier refused (${err.limit ?? 'rule'}): ${err.message}`);
      process.exitCode = 1;
      return;
    }
    throw err;
  }
}

main();
