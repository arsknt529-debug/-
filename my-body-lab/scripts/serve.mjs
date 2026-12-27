// 手元で確認するための簡単なサーバー。本番では使わない。 PORT / HOST で変更可
import { readFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { extname, join, normalize } from 'node:path';

const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.webmanifest': 'application/manifest+json', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2' };
const dist = new URL('../dist/', import.meta.url).pathname;

export function serve(port = 4173, host = '127.0.0.1') {
  const server = createServer(async (req, res) => {
    try {
      const path = normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname));
      const file = join(dist, path.endsWith('/') ? `${path}index.html` : path);
      const body = await readFile(file);
      res.writeHead(200, { 'content-type': TYPES[extname(file)] ?? 'application/octet-stream', 'cache-control': 'no-cache' }).end(body);
    } catch { res.writeHead(404).end('Not found'); }
  });
  return new Promise((resolve) => server.listen(port, host, () => resolve(server)));
}
if (process.argv[1] === new URL(import.meta.url).pathname) {
  const s = await serve(Number(process.env.PORT ?? 4173), process.env.HOST);
  console.log(`http://localhost:${s.address().port}/`);
}
