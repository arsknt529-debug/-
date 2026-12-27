// 8countコミュニティ: 掲示板API・体験申込・写真・管理画面 (Cloudflare Workers + D1 + KV)
import { adminPage } from './admin.js';

const HIROBA = [1, 2, 3, 4, 5, 6, 7, 8]; // 8つの広場(app.js の H と同じ番号)
const SAMPLES = ['s1', 's2', 's3', 's4', 's5', 's6', 's7', 's8', 's9'];
const JOINABLE = ['e1', 'e2', 'e3', ...HIROBA.map(n => 'r' + n)]; // e=集まり r=広場
export const PHOTOS = ['smile', 'group', 'talk', 'together', 'coach', 'care', 'trainer', 'r-roller', 'r-ball', 'r-balls', 'r-shelf', 'r-plant'];
const HIDE_AT = 3; // 別々の参加者からこの件数の報告で自動非表示
const ITEM = 'id, kind, parent, name, body, topic, owner, stamp';

const SCHEMA = [
  `CREATE TABLE IF NOT EXISTS items(id TEXT PRIMARY KEY, kind TEXT NOT NULL, parent TEXT NOT NULL DEFAULT '',
    name TEXT NOT NULL DEFAULT '', body TEXT NOT NULL DEFAULT '', topic INTEGER, owner TEXT NOT NULL,
    stamp TEXT NOT NULL, hidden INTEGER NOT NULL DEFAULT 0)`,
  `CREATE UNIQUE INDEX IF NOT EXISTS once ON items(kind, parent, owner) WHERE kind IN ('heart','join','mood','report')`,
  `CREATE INDEX IF NOT EXISTS by_kind ON items(kind, stamp)`,
  `CREATE INDEX IF NOT EXISTS by_parent ON items(parent, kind)`,
  `CREATE TABLE IF NOT EXISTS trials(id INTEGER PRIMARY KEY, who TEXT, store TEXT, name TEXT, contact TEXT,
    note TEXT, stamp TEXT NOT NULL, done INTEGER NOT NULL DEFAULT 0)`,
  `CREATE TABLE IF NOT EXISTS hits(bucket TEXT NOT NULL, at INTEGER NOT NULL)`,
  `CREATE INDEX IF NOT EXISTS by_bucket ON hits(bucket, at)`,
  `CREATE INDEX IF NOT EXISTS by_at ON hits(at)`,
];

const json = (data, status = 200, headers = {}) => new Response(JSON.stringify(data), {
  status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', 'x-content-type-options': 'nosniff', ...headers },
});
const bad = (status = 400) => json({ error: 'invalid' }, status);
const hex = bytes => [...bytes].map(b => b.toString(16).padStart(2, '0')).join('');
const newId = n => hex(crypto.getRandomValues(new Uint8Array(n)));
const sha = async text => new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text)));
const today = () => new Date().toLocaleDateString('sv-SE', { timeZone: 'Asia/Tokyo' });

function text(data, key, limit, required = true) {
  const v = typeof data[key] === 'string' ? data[key].trim() : '';
  return v.length > limit || (required && !v) ? null : v;
}
async function readJson(req) {
  // JSON以外を断るので、他サイトのフォームからは書き込めない
  if (!(req.headers.get('content-type') || '').startsWith('application/json')) return null;
  const raw = await req.text();
  if (raw.length > 16384) return null;
  try { const d = JSON.parse(raw); return d && typeof d === 'object' && !Array.isArray(d) ? d : null; } catch { return null; }
}

let ready;
const setup = db => ready ??= db.batch(SCHEMA.map(s => db.prepare(s))).catch(e => { ready = undefined; throw e; });
export const resetForTest = () => { ready = undefined; };

/** 接続元ごとの連投制限。IPアドレスはそのまま残さず、日替わりのハッシュにする。 */
async function limited(req, db, name, count, seconds) {
  const ip = req.headers.get('CF-Connecting-IP') || 'local';
  const bucket = name + ':' + hex((await sha(today() + ip)).slice(0, 12));
  const now = Math.floor(Date.now() / 1000);
  const row = await db.prepare('SELECT COUNT(*) n FROM hits WHERE bucket=? AND at>?').bind(bucket, now - seconds).first();
  if (row.n >= count) return true;
  await db.batch([
    db.prepare('DELETE FROM hits WHERE at<?').bind(now - 3600),
    db.prepare('INSERT INTO hits(bucket, at) VALUES(?,?)').bind(bucket, now),
  ]);
  return false;
}

async function list(db, vid) {
  const samples = SAMPLES.map(s => `'${s}'`).join();
  const { results } = await db.prepare(`
    WITH p AS (SELECT id FROM items WHERE kind='post' AND hidden=0 ORDER BY stamp DESC LIMIT 100)
    SELECT ${ITEM} FROM items WHERE id IN (SELECT id FROM p)
    UNION ALL SELECT ${ITEM} FROM items WHERE kind IN ('reply','heart') AND hidden=0 AND (parent IN (SELECT id FROM p) OR parent IN (${samples}))
    UNION ALL SELECT ${ITEM} FROM items WHERE kind='join'
    UNION ALL SELECT ${ITEM} FROM items WHERE kind='mood' AND parent=?
    ORDER BY stamp DESC`).bind(today()).all();
  return results.map(({ owner, ...r }) => ({ ...r, mine: owner === vid }));
}

async function write(req, db, vid) {
  const d = await readJson(req);
  if (!d) return bad();
  const kind = d.kind, parent = d.parent || '';
  if (typeof parent !== 'string') return bad();

  if (kind === 'delete') {
    const own = await db.prepare('SELECT 1 FROM items WHERE id=? AND owner=?').bind(parent, vid).first();
    if (!own) return bad(404);
    await db.batch([
      db.prepare('DELETE FROM items WHERE parent IN (SELECT id FROM items WHERE parent=?)').bind(parent),
      db.prepare('DELETE FROM items WHERE id=? OR parent=?').bind(parent, parent),
    ]);
    return json({ ok: true });
  }

  const found = parent && await db.prepare('SELECT kind FROM items WHERE id=? AND hidden=0').bind(parent).first();
  const target = found ? found.kind : SAMPLES.includes(parent) ? 'post' : '';
  const topic = HIROBA.includes(d.topic) ? d.topic : null;
  const talk = kind === 'post' || kind === 'reply';
  const name = talk ? text(d, 'name', 16) : '', body = talk ? text(d, 'body', 500) : '';
  const ok = {
    post: () => name && body && topic && !parent,
    reply: () => name && body && topic && target === 'post',
    heart: () => target === 'post',
    join: () => JOINABLE.includes(parent),
    mood: () => parent === today() && topic && topic <= 5,
    report: () => ['post', 'reply'].includes(target) && !SAMPLES.includes(parent),
  };
  if (!Object.hasOwn(ok, kind) || !ok[kind]()) return bad();
  if (await (talk ? limited(req, db, 'talk', 15, 600) : limited(req, db, 'tap', 90, 600))) return bad(429);

  await db.prepare(`INSERT OR IGNORE INTO items(${ITEM}) VALUES(?,?,?,?,?,?,?,?)`)
    .bind(newId(8), kind, parent, name, body, topic, vid, new Date().toISOString()).run();
  if (kind === 'report') {
    await db.prepare(`UPDATE items SET hidden=1 WHERE id=? AND (SELECT COUNT(*) FROM items WHERE kind='report' AND parent=?)>=?`)
      .bind(parent, parent, HIDE_AT).run();
  }
  return json({ ok: true });
}

async function trial(req, db) {
  const d = await readJson(req);
  if (!d) return bad();
  const row = [text(d, 'who', 20), text(d, 'store', 20), text(d, 'name', 40), text(d, 'contact', 120), text(d, 'note', 500, false)];
  if (row.includes(null)) return bad();
  if (await limited(req, db, 'trial', 5, 3600)) return bad(429);
  await db.prepare('INSERT INTO trials(who,store,name,contact,note,stamp) VALUES(?,?,?,?,?,?)').bind(...row, new Date().toISOString()).run();
  return json({ ok: true });
}

async function denied(req, env, db) {
  const want = env.HIROBA_ADMIN_PASSWORD || '';
  if (want.length < 10) return new Response('HIROBA_ADMIN_PASSWORD に10文字以上のパスワードを設定してください。', { status: 503, headers: { 'content-type': 'text/plain; charset=utf-8' } });
  const ask = () => new Response('ログインが必要です。', { status: 401, headers: { 'WWW-Authenticate': 'Basic realm="hiroba", charset="UTF-8"', 'content-type': 'text/plain; charset=utf-8' } });
  const auth = req.headers.get('authorization') || '';
  if (!auth.startsWith('Basic ')) return ask();
  let given = '';
  try { given = new TextDecoder().decode(Uint8Array.from(atob(auth.slice(6)), c => c.charCodeAt(0))); } catch { /* 不正な形式は不一致として扱う */ }
  const [a, b] = await Promise.all([sha(given.slice(given.indexOf(':') + 1)), sha(want)]);
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a[i] ^ b[i];
  if (!diff) return null;
  return await limited(req, db, 'login', 20, 3600) ? new Response('しばらく待ってからお試しください。', { status: 429, headers: { 'content-type': 'text/plain; charset=utf-8' } }) : ask();
}

async function admin(req, env, db, path) {
  const no = await denied(req, env, db);
  if (no) return no;
  if (path === '/admin' && req.method === 'GET') {
    const [trials, posts, joins] = await db.batch([
      db.prepare('SELECT * FROM trials ORDER BY done, id DESC LIMIT 300'),
      db.prepare(`SELECT i.*, (SELECT COUNT(*) FROM items r WHERE r.kind='report' AND r.parent=i.id) reports
        FROM items i WHERE kind IN ('post','reply') ORDER BY reports DESC, stamp DESC LIMIT 200`),
      db.prepare(`SELECT parent, COUNT(*) n FROM items WHERE kind='join' GROUP BY parent`),
    ]);
    const have = new Set((await env.PHOTOS.list()).keys.map(k => k.name));
    return adminPage({ trials: trials.results, posts: posts.results, joins: Object.fromEntries(joins.results.map(j => [j.parent, j.n])), photos: PHOTOS.map(p => [p, have.has(p)]) });
  }
  if (path === '/admin' && req.method === 'POST') {
    const d = await readJson(req);
    const sql = { hide: 'UPDATE items SET hidden=1-hidden WHERE id=?', done: 'UPDATE trials SET done=1-done WHERE id=?', drop: 'DELETE FROM trials WHERE id=?' };
    if (!d || !Object.hasOwn(sql, d.action) || typeof d.id !== 'string') return bad();
    await db.prepare(sql[d.action]).bind(d.id).run();
    return json({ ok: true });
  }
  if (path.startsWith('/admin/photos/') && req.method === 'PUT') {
    const name = path.slice(14);
    if (Number(req.headers.get('content-length')) > 3145728) return bad(413);
    const data = await req.arrayBuffer(), head = new Uint8Array(data.slice(0, 3));
    if (data.byteLength > 3145728) return bad(413);
    if (!PHOTOS.includes(name) || hex(head) !== 'ffd8ff') return bad();
    await env.PHOTOS.put(name, data);
    return json({ ok: true });
  }
  return bad(404);
}

async function photo(env, path) {
  const name = path.slice(8).replace(/\.jpg$/, '');
  const data = PHOTOS.includes(name) && await env.PHOTOS.get(name, 'stream');
  if (!data) return new Response('', { status: 404, headers: { 'cache-control': 'no-store' } });
  return new Response(data, { headers: { 'content-type': 'image/jpeg', 'cache-control': 'public, max-age=3600', 'x-content-type-options': 'nosniff' } });
}

export default {
  async fetch(req, env) {
    const url = new URL(req.url), path = url.pathname;
    if (path.startsWith('/photos/') && ['GET', 'HEAD'].includes(req.method)) return photo(env, path);
    await setup(env.DB);
    if (path === '/admin' || path.startsWith('/admin/')) return admin(req, env, env.DB, path);
    if (path === '/api/trial' && req.method === 'POST') return trial(req, env.DB);
    if (path !== '/api') return bad(404);

    const old = (req.headers.get('cookie') || '').match(/(?:^|;\s*)vid=([0-9a-f]{32})(?:;|$)/);
    const vid = old ? old[1] : newId(16);
    const res = req.method === 'GET' ? json(await list(env.DB, vid)) : req.method === 'POST' ? await write(req, env.DB, vid) : bad(405);
    if (!old) res.headers.set('set-cookie', `vid=${vid}; Path=/; Max-Age=31536000; HttpOnly; SameSite=Lax${url.protocol === 'https:' ? '; Secure' : ''}`);
    return res;
  },
};
