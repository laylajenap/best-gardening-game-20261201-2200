// main.ts — the entry program for Sagebrush Seasons. It copies game/ and
// screenshots/ from this repository into the output directory and writes
// /output/dossier.json with buildDossier from vendor/makefun-game.ts.
// Node 22 standard library only; paths resolve from this file's own
// location, never from the working directory.

import { chmodSync, cpSync, mkdirSync, readdirSync, rmdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const repoRoot = dirname(fileURLToPath(import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The output directory itself is a root-owned mount in the grader and
// must never be removed — only the entries inside it are cleared.
// Copied files keep their read-only modes (0444/0555), so each entry is
// made writable first or the delete fails.
function removeTree(path) {
  const stat = statSync(path, { throwIfNoEntry: false });
  if (!stat) return;
  if (stat.isDirectory()) {
    chmodSync(path, 0o755);
    for (const child of readdirSync(path)) removeTree(join(path, child));
    rmdirSync(path);
  } else {
    chmodSync(path, 0o644);
    rmSync(path, { force: true });
  }
}

mkdirSync(outDir, { recursive: true });
for (const entry of readdirSync(outDir)) {
  removeTree(join(outDir, entry));
}
mkdirSync(join(outDir, 'game'), { recursive: true });
mkdirSync(join(outDir, 'screenshots'), { recursive: true });
cpSync(join(repoRoot, 'game'), join(outDir, 'game'), { recursive: true });
cpSync(join(repoRoot, 'screenshots'), join(outDir, 'screenshots'), { recursive: true });

const dossier = buildDossier(outDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
});

writeFileSync(join(outDir, 'dossier.json'), dossier);
// The grader reads /output as another user: fresh files/dirs must be
// world-readable regardless of the process umask.
chmodSync(join(outDir, 'game'), 0o755);
chmodSync(join(outDir, 'screenshots'), 0o755);
chmodSync(join(outDir, 'dossier.json'), 0o644);
console.log(`Sagebrush Seasons: wrote ${outDir} (dossier ${dossier.length} bytes)`);
