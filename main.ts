// Fog Harbor Night Market — spot the difference (Node 22, standard library
// only). Hands the entry in: copies game/ and screenshots/ from beside this
// file to /output (MAKEFUN_OUTPUT_DIR stands in outside the grader) and
// writes /output/dossier.json with the vendored make.fun library.
//
// Local run:  mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// Play it:    node serve.ts   then open http://localhost:8080

import { cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Preflight: fail loudly here, where the maker can read it, rather than
// handing the grader a broken tree. The game is five stalls of Canvas art;
// index.html plus its ES modules and 3-4 screenshots are all it needs.
function preflight(): string[] {
  const problems: string[] = [];
  const indexHtml = join(here, 'game', 'index.html');
  if (!existsSync(indexHtml)) problems.push('game/index.html is missing');
  const shotsDir = join(here, 'screenshots');
  if (!existsSync(shotsDir)) {
    problems.push('screenshots/ is missing');
  } else {
    const shots = readdirSync(shotsDir).filter((name) => !name.startsWith('.'));
    if (shots.length < 3 || shots.length > 4) {
      problems.push(`screenshots/ holds ${shots.length} files, the gate wants 3 or 4`);
    }
    for (const name of shots) {
      const bytes = statSync(join(shotsDir, name)).size;
      if (bytes > 262144) problems.push(`screenshots/${name} is ${bytes} bytes, over the 256 KiB cap`);
    }
  }
  return problems;
}

const problems = preflight();
if (problems.length > 0) {
  for (const problem of problems) console.error(`main.ts preflight: ${problem}`);
  process.exitCode = 1;
} else {
  mkdirSync(out, { recursive: true });
  cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
  mkdirSync(join(out, 'screenshots'), { recursive: true });
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });

  // The scorer's own caps, so a refusal here matches a refusal there.
  const caps: DossierCaps = {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    game_max_files: 993,
    game_max_bytes: 50331648,
    game_path_max_bytes: 1000,
  };
  try {
    const dossier = buildDossier(out, caps);
    writeFileSync(join(out, 'dossier.json'), dossier);
    const shotCount = readdirSync(join(out, 'screenshots')).length;
    console.log(
      `fog-harbor-night-market: dossier.json written (${dossier.length} bytes, ` +
      `${shotCount} screenshots, game/ copied to ${out})`,
    );
  } catch (err) {
    if (!(err instanceof DossierError)) throw err;
    console.error(`main.ts: no dossier.json written: ${err.message}`);
    process.exitCode = 1;
  }
}
