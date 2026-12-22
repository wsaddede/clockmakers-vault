// The Clockmaker's Vault — make.fun entry hand-in (Node 22, standard library only).
// Copies game/ and screenshots/ from beside this file into the output directory
// (/output in the grader, MAKEFUN_OUTPUT_DIR elsewhere) and writes dossier.json
// with the vendored make.fun library, unchanged. Every path is resolved from
// this file's own location, never from the working directory, and nothing here
// reads the clock, the network or the environment beyond the output override,
// so repeated runs in a read-only sandbox produce byte-identical dossiers.

import { chmodSync, cpSync, existsSync, mkdirSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR || '/output';

const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

// Keep the output mount point itself, clear stale children, then copy and
// normalise permissions so a read-only source tree cannot poison /output
// for a different grader user or a repeat run.
mkdirSync(out, { recursive: true });
for (const name of readdirSync(out)) rmSync(join(out, name), { recursive: true, force: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}
const chmodTree = (p) => {
  if (statSync(p).isDirectory()) {
    chmodSync(p, 0o755);
    for (const name of readdirSync(p)) chmodTree(join(p, name));
  } else chmodSync(p, 0o644);
};
writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
chmodTree(out);
console.log('dossier.json written');
