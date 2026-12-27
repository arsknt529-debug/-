import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { beforeEach, test } from 'node:test';
import worker, { resetForTest } from '../src/worker.js';

// D1とKVの、テストに必要な部分だけの代役
function d1() {
  const con = new DatabaseSync(':memory:');
  const prepare = (sql, args = []) => ({
    bind: (...a) => prepare(sql, a),
    first: async () => con.prepare(sql).get(...args) ?? null,
    all: async () => ({ results: con.prepare(sql).all(...args) }),
    run: async () => con.prepare(sql).run(...args),
    any: () => (/^\s*(SELECT|WITH)/i.test(sql) ? { results: con.prepare(sql).all(...args) } : con.prepare(sql).run(...args)),
  });
  return { prepare, batch: async list => list.map(s => s.any()) };
}
function kv() {
  const m = new Map();
  return { get: async k => m.get(k) ?? null, put: async (k, v) => void m.set(k, v), list: async () => ({ keys: [...m.keys()].map(name => ({ name })) }) };
}

let env, ip = 0;
beforeEach(() => { resetForTest(); env = { DB: d1(), PHOTOS: kv(), HIROBA_ADMIN_PASSWORD: 'correct-horse' }; });

const call = (path, o = {}) => worker.fetch(new Request('https://x.test' + path, o), env);
async function visitor() {
  const from = '203.0.113.' + ++ip;
  const cookie = (await call('/api')).headers.get('set-cookie').split(';')[0];
  const h = { cookie, 'content-type': 'application/json', 'CF-Connecting-IP': from };
  return {
    send: async (d, path = '/api', extra = {}) => (await call(path, { method: 'POST', headers: { ...h, ...extra }, body: JSON.stringify(d) })).status,
    list: async () => (await call('/api', { headers: h })).json(),
  };
}
const post = { kind: 'post', name: 'あ', body: 'こんにちは', topic: 5 };
const basic = pw => ({ authorization: 'Basic ' + btoa('x:' + pw) });

test('削除は本人だけができ、返信と共感も消える', async () => {
  const a = await visitor(), b = await visitor();
  assert.equal(await a.send(post), 200);
  const [p] = await a.list();
  assert.equal(p.mine, true); assert.equal('owner' in p, false);
  assert.equal(await b.send({ kind: 'reply', parent: p.id, name: 'い', body: 'はい', topic: 5 }), 200);
  assert.equal(await b.send({ kind: 'heart', parent: p.id }), 200);
  assert.equal((await b.list()).find(x => x.id === p.id).mine, false);
  assert.equal(await b.send({ kind: 'delete', parent: p.id }), 404);
  assert.equal(await a.send({ kind: 'delete', parent: p.id }), 200);
  assert.deepEqual(await a.list(), []);
});

test('ワンタップは一人一回だけ数える', async () => {
  const a = await visitor(), day = new Date().toLocaleDateString('sv-SE', { timeZone: 'Asia/Tokyo' });
  for (let i = 0; i < 2; i++) for (const d of [{ kind: 'heart', parent: 's1' }, { kind: 'mood', parent: day, topic: 1 }, { kind: 'join', parent: 'e1' }]) assert.equal(await a.send(d), 200);
  assert.equal((await a.list()).length, 3);
});

test('不正な入力を断る', async () => {
  const a = await visitor();
  for (const d of [{ ...post, name: '' }, { ...post, body: 'x'.repeat(501) }, { ...post, topic: 9 }, { ...post, parent: 's1' }, { kind: 'reply', parent: 'zz', name: 'a', body: 'x', topic: 1 },
    { kind: 'join', parent: 'e9' }, { kind: 'constructor' }, { kind: 'heart', parent: {} }, { kind: 'mood', parent: '2020-01-01', topic: 1 }, { kind: 'report', parent: 's1' }, []]) assert.equal(await a.send(d), 400, JSON.stringify(d));
  assert.equal(await a.send(post, '/api', { 'content-type': 'text/plain' }), 400);
});

test('別々の3人の報告で隠れる', async () => {
  const a = await visitor(), b = await visitor();
  await a.send(post);
  const parent = (await a.list())[0].id;
  for (let i = 0; i < 3; i++) await b.send({ kind: 'report', parent });
  assert.equal((await a.list()).length, 1);
  for (let i = 0; i < 2; i++) await (await visitor()).send({ kind: 'report', parent });
  assert.deepEqual(await a.list(), []);
});

test('連投を止め、別の接続元には影響しない', async () => {
  const a = await visitor(), b = await visitor(), codes = [];
  for (let i = 0; i < 16; i++) codes.push(await a.send(post));
  assert.deepEqual(codes, [...Array(15).fill(200), 429]);
  assert.equal(await b.send(post), 200);
});

test('申し込みは管理画面だけに出る', async () => {
  const a = await visitor(), t = { who: '自分', store: '伏見店', name: '<b>山</b>', contact: 'a@example.com', note: '' };
  assert.equal(await a.send(t, '/api/trial'), 200);
  assert.equal(await a.send({ ...t, contact: '' }, '/api/trial'), 400);
  assert.equal(JSON.stringify(await a.list()).includes('example.com'), false);
  assert.equal((await call('/admin')).status, 401);
  assert.equal((await call('/admin', { headers: basic('wrong') })).status, 401);
  assert.equal(await a.send({ action: 'done', id: '1' }, '/admin'), 401);
  const page = await (await call('/admin', { headers: basic('correct-horse') })).text();
  assert.ok(page.includes('a@example.com')); assert.equal(page.includes('<b>山</b>'), false);
  assert.equal(await a.send({ action: 'done', id: '1' }, '/admin', basic('correct-horse')), 200);
  assert.equal(await a.send({ action: 'drop', id: '1' }, '/admin', basic('correct-horse')), 200);
  assert.equal((await (await call('/admin', { headers: basic('correct-horse') })).text()).includes('a@example.com'), false);
  env.HIROBA_ADMIN_PASSWORD = '';
  assert.equal((await call('/admin', { headers: basic('') })).status, 503);
});

test('写真は管理者だけが、決まった名前のJPEGを入れられる', async () => {
  const jpg = new Uint8Array(1000); jpg.set([0xff, 0xd8, 0xff]);
  const put = async (n, body, headers = basic('correct-horse')) => (await call('/admin/photos/' + n, { method: 'PUT', headers, body })).status;
  assert.equal(await put('smile', jpg, {}), 401);
  assert.equal((await call('/photos/smile.jpg')).status, 404);
  assert.equal(await put('smile', '<html>'), 400);
  assert.equal(await put('other', jpg), 400);
  const big = new Uint8Array(3145729); big.set(jpg);
  assert.equal(await put('smile', big), 413);
  assert.equal(await put('smile', jpg), 200);
  const res = await call('/photos/smile.jpg');
  assert.equal(res.headers.get('content-type'), 'image/jpeg');
  assert.equal((await res.arrayBuffer()).byteLength, 1000);
});

test('8つの広場に参加でき、投稿と報告もできる', async () => {
  const a = await visitor();
  assert.equal(await a.send({ kind: 'join', parent: 'r8' }), 200);
  assert.equal(await a.send({ kind: 'join', parent: 'r9' }), 400);
  assert.equal(await a.send({ ...post, topic: 8 }), 200);
  assert.equal(await a.send({ kind: 'heart', parent: 's9' }), 200);
  assert.equal((await a.list()).find(x => x.kind === 'join').parent, 'r8');
});
