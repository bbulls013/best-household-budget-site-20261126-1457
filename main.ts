// SakuRumah — entry point (Node 22, standard library only).
//
// The site itself lives in app/ as plain static files (HTML, CSS, ES modules)
// that a browser opens at app/index.html with no build step and no network
// request. This program hands the entry in: it copies app/ and screenshots/
// from beside this file into the output directory and writes dossier.json
// there with buildDossier from the vendored make.fun library, so the dossier
// the judge reads is exactly the one the scorer rebuilds.
//
// Run locally with:  mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// In the grader container the output directory is /output.

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(out, { recursive: true });
cpSync(join(here, 'app'), join(out, 'app'), { recursive: true });

const shots = join(here, 'screenshots');
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(shots)) {
  cpSync(shots, join(out, 'screenshots'), { recursive: true });
}

// Caps mirror the scorer's gate: at most 4 screenshots of 256 KiB each, and
// app/ stays inside 993 entries and 16 MiB so /output keeps room for
// dossier.json under the platform's own limits.
const dossier = buildDossier(out, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
});
writeFileSync(join(out, 'dossier.json'), dossier);
console.log(`SakuRumah: app/ + screenshots/ copied to ${out}, dossier.json written (${dossier.length} bytes).`);
