// THE TIDEKEEPER'S HUT — entrypoint: hands the game in.
// Copies game/ and screenshots/ from beside this file to /output and writes
// /output/dossier.json with buildDossier from vendor/makefun-game.ts,
// exactly as the kit's starter does. Outside the grader, MAKEFUN_OUTPUT_DIR
// stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// Runs twice in the grader; both runs must write the same bytes.
import { buildDossier } from './vendor/makefun-game.ts';
import {
  copyFileSync,
  existsSync,
  lstatSync,
  mkdirSync,
  readdirSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const root = dirname(fileURLToPath(import.meta.url));

function copyTree(srcDir: string, dstDir: string): void {
  mkdirSync(dstDir, { recursive: true });
  const names = readdirSync(srcDir).sort();
  for (const name of names) {
    const src = join(srcDir, name);
    const dst = join(dstDir, name);
    const st = lstatSync(src);
    if (st.isSymbolicLink()) {
      throw new Error(`main.ts: ${src} is a symbolic link, refusing`);
    }
    if (st.isDirectory()) {
      copyTree(src, dst);
    } else if (st.isFile()) {
      copyFileSync(src, dst);
    }
  }
}

function main(): void {
  const gameDir = join(root, 'game');
  const shotsDir = join(root, 'screenshots');
  if (!existsSync(gameDir)) throw new Error('main.ts: game/ is missing from the repository');
  if (!existsSync(shotsDir)) throw new Error('main.ts: screenshots/ is missing from the repository');
  mkdirSync(out, { recursive: true });
  for (const name of readdirSync(out)) rmSync(join(out, name), { recursive: true, force: true });
  copyTree(join(root, 'game'), join(out, 'game'));
  copyTree(join(root, 'screenshots'), join(out, 'screenshots'));
  const dossier = buildDossier(out, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    game_max_files: 993,
    game_max_bytes: 50331648,
  });
  writeFileSync(join(out, 'dossier.json'), dossier);
  console.log(`main.ts: dossier.json written (${dossier.length} bytes)`);
}

main();
