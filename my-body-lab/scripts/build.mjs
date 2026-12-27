// dist/ に公開用の静的ファイルを作る
import { createHash } from 'node:crypto';
import { cp, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { build } from 'esbuild';

const root = new URL('..', import.meta.url).pathname;
const dist = `${root}dist`;
const sha = (s) => createHash('sha256').update(s).digest('hex').slice(0, 10);

await rm(dist, { recursive: true, force: true });
await cp(`${root}static`, dist, { recursive: true });
const out = await build({
  entryPoints: { app: `${root}src/ui/main.ts`, style: `${root}src/ui/style.css` },
  outdir: dist, bundle: true, minify: true, format: 'esm', target: ['safari15', 'chrome100'], charset: 'utf8',
  entryNames: '[name].[hash]', external: ['./fonts/*'], metafile: true,
});
const names = Object.keys(out.metafile.outputs).map((p) => p.split('/').pop());
const html = (await readFile(`${dist}/index.html`, 'utf8')).replace('%CSS%', names.find((n) => n.endsWith('.css'))).replace('%JS%', names.find((n) => n.endsWith('.js')));
await writeFile(`${dist}/index.html`, html);

const files = (await readdir(dist, { recursive: true, withFileTypes: true })).filter((f) => f.isFile() && !['sw.js', '_headers'].includes(f.name))
  .map((f) => `./${`${f.parentPath}/${f.name}`.slice(dist.length + 1)}`).sort();
const contents = await Promise.all(files.map((f) => readFile(`${dist}/${f}`)));
const sw = (await readFile(`${dist}/sw.js`, 'utf8')).replace('%FILES%', JSON.stringify(files));
await writeFile(`${dist}/sw.js`, sw.replace('%VERSION%', sha(Buffer.concat([Buffer.from(sw), ...contents]))));
console.log(`dist/ に ${files.length + 1} ファイル、計 ${Math.round(contents.reduce((n, c) => n + c.length, 0) / 1024)}KB`);
