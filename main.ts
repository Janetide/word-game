// Word Sprout hand-in: copies game/ and screenshots/ from this repository
// into the output directory and writes /output/dossier.json with the house
// library's buildDossier. Standard library only, no network, no build step.
//
// The grader runs this as `node main.ts` with the repository read-only at
// /bot and a writable /output. Outside the grader, MAKEFUN_OUTPUT_DIR stands
// in for /output.
//
// The output directory itself is never removed: the grader mounts it
// root-owned, so deleting it fails. Only the entries inside it are cleared.
// Files copied out of the read-only repository keep their read-only modes, so
// before deleting a previous run's entries they are chmodded writable
// bottom-up (directories 0755, files 0644, symlinks skipped) or the delete
// fails with EACCES.
import { buildDossier } from './vendor/makefun-game.ts';
import {
  chmodSync,
  cpSync,
  existsSync,
  lstatSync,
  mkdirSync,
  readdirSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const repoRoot = dirname(fileURLToPath(import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';

// Make a tree writable bottom-up so it can be deleted: children first, then
// their parent directory. Symlinks are skipped (never followed).
function makeWritable(path) {
  const st = lstatSync(path);
  if (st.isSymbolicLink()) return;
  if (st.isDirectory()) {
    for (const entry of readdirSync(path)) {
      makeWritable(join(path, entry));
    }
    try {
      chmodSync(path, 0o755);
    } catch {
      // Best effort: a directory we cannot chmod may still delete.
    }
  } else {
    try {
      chmodSync(path, 0o644);
    } catch {
      // Best effort.
    }
  }
}

// Clear only the entries inside the output directory, never the directory.
function clearOutput(dir) {
  if (!existsSync(dir)) {
    mkdirSync(dir, { recursive: true });
    return;
  }
  for (const entry of readdirSync(dir)) {
    const path = join(dir, entry);
    makeWritable(path);
    rmSync(path, { recursive: true, force: true });
  }
}

clearOutput(outDir);
cpSync(join(repoRoot, 'game'), join(outDir, 'game'), { recursive: true });
cpSync(join(repoRoot, 'screenshots'), join(outDir, 'screenshots'), {
  recursive: true,
});
writeFileSync(
  join(outDir, 'dossier.json'),
  buildDossier(outDir, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    game_max_files: 993,
    game_max_bytes: 50331648,
  }),
);
