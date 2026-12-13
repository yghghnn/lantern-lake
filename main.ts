// Lantern Lake — make.fun fishing game entry point (Node 22, standard library only).
//
// Hand-in contract: copy this repository's game/ and screenshots/ folders into the
// output directory (MAKEFUN_OUTPUT_DIR when set, otherwise /output), then write
// dossier.json there with buildDossier from the vendored make.fun library.
// Run locally with:  mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, lstatSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The scorer's caps for this competition: only text_max_bytes shapes the dossier text;
// the rest refuse entries the scorer would refuse anyway.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

// Completeness self-check authored for this entry: Lantern Lake must present a full
// fishing day — the lake itself, a catch log, a lakeside shop, and its prize fish.
const REQUIRED_MARKERS = ['Lantern Lake', 'Catch log', 'Lakeside shop', 'Moon Koi'];

function checkGameMarkers(): string[] {
  const indexPath = join(here, 'game', 'index.html');
  if (!existsSync(indexPath)) return ['game/index.html is missing'];
  const html = readFileSync(indexPath, 'utf8');
  return REQUIRED_MARKERS.filter((marker) => !html.includes(marker)).map(
    (marker) => `game/index.html is missing marker "${marker}"`,
  );
}

// When buildDossier refuses, list every local reason we can measure so the failure
// is fixable from this run's output alone.
function describeRefusals(): string[] {
  const problems: string[] = [];
  const gameDir = join(outDir, 'game');
  const shotsDir = join(outDir, 'screenshots');

  if (!existsSync(gameDir)) {
    problems.push('game/ is missing from the output');
  } else {
    let entries = 0;
    let totalBytes = 0;
    const stack = [''];
    while (stack.length > 0) {
      const rel = stack.pop()!;
      for (const entry of readdirSync(join(gameDir, rel), { withFileTypes: true })) {
        const path = rel === '' ? entry.name : `${rel}/${entry.name}`;
        entries += 1;
        if (Buffer.byteLength(path) > (caps.game_path_max_bytes ?? 1000)) {
          problems.push(`game/${path} path exceeds ${caps.game_path_max_bytes} bytes`);
        }
        if (entry.isDirectory()) stack.push(path);
        else if (entry.isFile()) totalBytes += lstatSync(join(gameDir, path)).size;
        else problems.push(`game/${path} is not a plain file or directory`);
      }
    }
    if (entries > (caps.game_max_files ?? 993)) {
      problems.push(`game/ holds ${entries} entries (max ${caps.game_max_files})`);
    }
    if (totalBytes > (caps.game_max_bytes ?? 50331648)) {
      problems.push(`game/ files total ${totalBytes} bytes (max ${caps.game_max_bytes})`);
    }
    if (!existsSync(join(gameDir, 'index.html'))) problems.push('game/index.html is missing');
  }

  if (!existsSync(shotsDir)) {
    problems.push('screenshots/ is missing from the output');
  } else {
    const shots = readdirSync(shotsDir, { withFileTypes: true })
      .filter((e) => e.isFile() && !e.name.startsWith('.'))
      .map((e) => e.name)
      .sort();
    if (shots.length === 0) problems.push('screenshots/ holds no image');
    if (shots.length > (caps.screenshots?.max ?? 4)) {
      problems.push(`screenshots/ holds ${shots.length} files (max ${caps.screenshots?.max})`);
    }
    for (const name of shots) {
      const bytes = lstatSync(join(shotsDir, name)).size;
      if (bytes > (caps.screenshots?.max_bytes ?? 262144)) {
        problems.push(`screenshots/${name} is ${bytes} bytes (max ${caps.screenshots?.max_bytes})`);
      }
      if (!/\.(png|jpe?g)$/i.test(name)) problems.push(`screenshots/${name} is not a PNG or JPEG`);
    }
  }
  return problems;
}

function fail(lines: string[]): never {
  for (const line of lines) console.error(line);
  process.exit(1);
}

// 1. The game itself must be complete before anything is handed in.
const markerProblems = checkGameMarkers();
if (markerProblems.length > 0) {
  fail(['Lantern Lake completeness check failed:', ...markerProblems.map((p) => `  ${p}`)]);
}

// 2. Copy the playable game and its screenshots into the output directory.
mkdirSync(outDir, { recursive: true });
cpSync(join(here, 'game'), join(outDir, 'game'), { recursive: true });
mkdirSync(join(outDir, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(outDir, 'screenshots'), { recursive: true });
}

// 3. Build the dossier the judge reads; refuse loudly if the library rejects the entry.
try {
  writeFileSync(join(outDir, 'dossier.json'), buildDossier(outDir, caps));
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  const problems = describeRefusals();
  fail([
    'dossier.json was not written: buildDossier refused this entry.',
    ...(problems.length > 0 ? problems.map((p) => `  ${p}`) : []),
    `  buildDossier: ${err.message}`,
  ]);
}

console.log('Lantern Lake hand-in complete: game/, screenshots/ and dossier.json are in the output directory.');
