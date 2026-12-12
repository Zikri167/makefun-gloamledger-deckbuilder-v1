// Gloamledger entry builder: copies the static game and its screenshots into the
// output directory, then writes the dossier the scorer recomputes byte for byte.
import { cpSync, existsSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError } from './vendor/makefun-game.ts';

const here = dirname(fileURLToPath(import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';

for (const part of ['game', 'screenshots']) {
  const src = join(here, part);
  if (!existsSync(src)) {
    console.error(`gloamledger: missing ${part}/ next to main.ts — cannot build the entry`);
    process.exit(1);
  }
}
mkdirSync(outDir, { recursive: true });
for (const part of ['game', 'screenshots']) {
  rmSync(join(outDir, part), { recursive: true, force: true });
  cpSync(join(here, part), join(outDir, part), { recursive: true });
}
try {
  const dossier = buildDossier(outDir, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    game_max_files: 993,
    game_max_bytes: 50331648,
  });
  writeFileSync(join(outDir, 'dossier.json'), dossier);
  console.log(`gloamledger: game + screenshots copied to ${outDir}, dossier.json written (${dossier.length} bytes)`);
} catch (err) {
  if (err instanceof DossierError) {
    console.error(`gloamledger: dossier refused (${err.limit ?? 'no limit named'}): ${err.message}`);
  } else {
    console.error('gloamledger: dossier failed:', err);
  }
  process.exit(1);
}
