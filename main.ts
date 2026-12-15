// Twin Pictures — 64 Differences: the entry program for the make.fun spot-the-difference
// contest (best-spot-the-difference-game-20261215-0400).
//
// The game itself is the game/ folder beside this file: plain static files a desktop
// browser loads offline (game/index.html plus its ES modules, no library, no network
// request). Eight hand-painted canvas scenes, eight differences in each, sixty-four
// in all. This program hands the entry in: it copies game/ and screenshots/ to the
// output directory (/output in the grader, MAKEFUN_OUTPUT_DIR anywhere else) and
// writes dossier.json there with the vendored make.fun library.
//
// Run it locally with:  mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// Play it locally with: node serve.ts   (then open http://localhost:8080)

import { closeSync, cpSync, existsSync, mkdirSync, openSync, readdirSync, readSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The scorer's caps: four screenshots at most, each at most 256 KiB, and the text
// budget the dossier itself is trimmed to.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function fail(message: string): never {
  console.error(`main.ts: ${message}`);
  process.exit(1);
}

// ---- sanity checks before anything is copied -------------------------------
const gameDir = join(here, 'game');
if (!existsSync(join(gameDir, 'index.html'))) {
  fail('game/index.html is missing; there is no game to hand in');
}

const shotsDir = join(here, 'screenshots');
if (!existsSync(shotsDir)) fail('screenshots/ is missing');
const shots = readdirSync(shotsDir)
  .filter((name) => !name.startsWith('.'))
  .sort();
if (shots.length < 3 || shots.length > 4) {
  fail(`screenshots/ holds ${shots.length} files; the contest wants 3 or 4`);
}
for (const name of shots) {
  if (!/\.(png|jpe?g)$/i.test(name)) fail(`screenshots/${name} is not a PNG or JPEG`);
  const bytes = statSync(join(shotsDir, name)).size;
  if (bytes > 262144) fail(`screenshots/${name} is ${bytes} bytes, over the 262144 cap`);
  // Extension is not proof: check the magic bytes really are PNG or JPEG,
  // so a renamed file fails here with a clear message instead of at the gate.
  const head = Buffer.alloc(8);
  const fd = openSync(join(shotsDir, name), 'r');
  try {
    readSync(fd, head, 0, 8, 0);
  } finally {
    closeSync(fd);
  }
  const isPng = head.equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]));
  const isJpeg = head[0] === 0xff && head[1] === 0xd8 && head[2] === 0xff;
  if (!isPng && !isJpeg) fail(`screenshots/${name} is neither a PNG nor a JPEG (bad magic bytes)`);
}

// ---- copy the entry into the output directory ------------------------------
mkdirSync(out, { recursive: true });
cpSync(gameDir, join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
cpSync(shotsDir, join(out, 'screenshots'), { recursive: true });

// ---- write the dossier ------------------------------------------------------
try {
  const dossier = buildDossier(out, caps);
  writeFileSync(join(out, 'dossier.json'), dossier);
  const countFiles = (dir: string): number =>
    readdirSync(dir, { withFileTypes: true }).reduce(
      (n, e) => n + (e.isDirectory() ? countFiles(join(dir, e.name)) : 1), 0);
  console.log(`twin-pictures: copied game/ (${countFiles(gameDir)} files) and ${shots.length} screenshots (${shots.join(', ')}) to ${out}`);
  console.log(`twin-pictures: wrote dossier.json (${dossier.length} bytes) — 8 pictures, 64 differences, ready to judge`);
} catch (err) {
  if (err instanceof DossierError) fail(`buildDossier refused this entry: ${err.message}`);
  throw err;
}
