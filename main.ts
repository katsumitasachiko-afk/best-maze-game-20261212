import { chmodSync, existsSync, lstatSync, mkdirSync, readFileSync, readdirSync, realpathSync, writeFileSync } from 'node:fs';
import { dirname, isAbsolute, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const repository = dirname(fileURLToPath(import.meta.url));
const requestedOutput = resolve(process.env.MAKEFUN_OUTPUT_DIR || '/output');

function canonicalDestination(path: string): string {
  if (existsSync(path)) return realpathSync(path);
  return join(canonicalDestination(dirname(path)), path.slice(dirname(path).length + (dirname(path).endsWith('/') ? 0 : 1)));
}

function inside(path: string, parent: string): boolean {
  const remainder = relative(parent, path);
  return remainder === '' || !remainder.startsWith('..') && !isAbsolute(remainder);
}

function copyPlainDirectory(source: string, destination: string): void {
  if (!lstatSync(source).isDirectory()) throw new Error(`Expected a directory: ${source}`);
  mkdirSync(destination, { mode: 0o755 });
  chmodSync(destination, 0o755);
  for (const name of readdirSync(source).sort()) {
    if (!/^[A-Za-z0-9_][A-Za-z0-9._-]*$/.test(name)) throw new Error(`Unsupported output name: ${name}`);
    const input = join(source, name), output = join(destination, name), metadata = lstatSync(input);
    if (metadata.isDirectory()) copyPlainDirectory(input, output);
    else if (metadata.isFile()) {
      writeFileSync(output, readFileSync(input), { mode: 0o644, flag: 'wx' });
      chmodSync(output, 0o644);
    } else throw new Error(`Only plain files and directories may be handed in: ${input}`);
  }
}

const output = canonicalDestination(requestedOutput);
for (const folder of ['game', 'screenshots']) {
  const source = realpathSync(join(repository, folder));
  if (inside(output, source) || inside(source, output)) throw new Error(`Output must be separate from the repository's ${folder}/ tree.`);
}
const screenshots = readdirSync(join(repository, 'screenshots')).sort();
if (screenshots.length < 3 || screenshots.length > 4 || screenshots.some(name => !/\.(jpg|jpeg|png)$/i.test(name))) {
  throw new Error('screenshots/ must contain exactly three or four PNG/JPEG captures.');
}
mkdirSync(output, { recursive: true, mode: 0o755 });
if (readdirSync(output).length !== 0) throw new Error('Use an empty output directory for a reproducible hand-in.');
copyPlainDirectory(join(repository, 'game'), join(output, 'game'));
copyPlainDirectory(join(repository, 'screenshots'), join(output, 'screenshots'));
const dossier = buildDossier(output, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
});
if (Buffer.byteLength(dossier) > 1572864) throw new Error('dossier.json exceeds the competition limit.');
writeFileSync(join(output, 'dossier.json'), dossier, { mode: 0o644, flag: 'wx' });
chmodSync(join(output, 'dossier.json'), 0o644);
console.log(`TIDEGLASS handed in: ${screenshots.length} captures and the original static game.`);
