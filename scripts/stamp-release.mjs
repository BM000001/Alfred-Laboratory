import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { readFile, readdir, writeFile } from 'node:fs/promises';

const [entryHtml, worker] = await Promise.all([
  readFile('dist/index.html', 'utf8'),
  readFile('dist/sw.js', 'utf8'),
]);
// Include the deferred application entry in the same offline installation as its bootstrap.
const assets = await readdir('dist/assets');
const entries = assets.filter(name => /^renderApp-[\w-]+\.js$/.test(name));
if (entries.length !== 1) throw new Error('Entrada do aplicativo ausente ou ambígua.');
const curriculumEntry = assets.filter(name => /^CurriculumLibrary-[\w-]+\.js$/.test(name));
if (curriculumEntry.length !== 1) throw new Error('Entrada das trilhas offline ausente ou ambígua.');
const styles = assets.filter(name => /^(?:renderApp|CurriculumLibrary)-[\w-]+\.css$/.test(name))
  .map(name => `<link rel="preload" as="style" href="./assets/${name}" />`);
const fonts = assets.filter(name => /^noto-[\w-]+\.(?:woff2?|ttf)$/.test(name))
  .map(name => `<link rel="preload" as="font" href="./assets/${name}" crossorigin />`);
const modules = [...entries, ...curriculumEntry].map(name => `<link rel="modulepreload" href="./assets/${name}" />`);
const html = entryHtml.replace('</head>', `${[...styles, ...fonts, ...modules].join('\n')}\n</head>`);
const candidate = process.env.GITHUB_SHA ?? spawnSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).stdout?.trim();
const revision = candidate && /^[a-f\d]{40}$/.test(candidate) ? candidate : null;
if (process.env.GITHUB_SHA && !revision) throw new Error('Revisão inválida para a identificação do build.');
const label = revision?.slice(0, 7) ?? 'local';
const build = createHash('sha256').update(html).update(worker).digest('hex').slice(0, 16);
if (!worker.includes('__ALFRED_SHELL_BUILD__') || !html.includes('</head>')) {
  throw new Error('Marcadores da versão da interface ausentes.');
}
await Promise.all([
  writeFile('dist/sw.js', worker.replace('__ALFRED_SHELL_BUILD__', build)),
  writeFile('dist/index.html', html.replace('</head>', `<meta name="alfred-build" content="${label} · ${build}" />\n  </head>`)),
  writeFile('dist/version.json', JSON.stringify({ revision, build }) + '\n'),
]);
