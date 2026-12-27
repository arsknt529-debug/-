// ビルド時に FILES と VERSION を埋め込む。キャッシュするのは静的ファイルだけ（回答は通信に出ないので対象にならない）。
const VERSION = '%VERSION%';
const FILES = %FILES%;
const PREFIX = 'my-body-lab-';
const CACHE = PREFIX + VERSION;

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys()
    .then((keys) => Promise.all(keys.filter((k) => k.startsWith(PREFIX) && k !== CACHE).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const { request } = e;
  if (request.method !== 'GET' || new URL(request.url).origin !== location.origin) return;
  if (request.mode === 'navigate') {
    // 安全に関する文章の修正が早く届くよう、画面はネットワークを優先し、3秒でキャッシュに切り替える
    const cached = () => caches.open(CACHE).then((c) => c.match('./index.html'));
    const timeout = new Promise((resolve) => setTimeout(resolve, 3000)).then(cached);
    const online = fetch(request).then((r) => (r.ok ? r : cached().then((c) => c || r)));
    e.respondWith(Promise.race([online, timeout.then((c) => c || online)]).catch(cached));
    return;
  }
  e.respondWith(caches.open(CACHE).then((c) => c.match(request)).then((hit) => hit || fetch(request)));
});
