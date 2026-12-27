import assert from 'node:assert/strict';
import { test } from 'node:test';
import { classifyFamily, classifyType, tendencyPercent } from '../src/engine/classify.ts';
import type { FamilyAnswer, SubAnswer } from '../src/engine/types.ts';
import { TYPE_IDS, answersFor, product } from './helpers.ts';

const base = (s: string) => Object.fromEntries([...s].map((c, i) => [`q${i + 1}`, c as FamilyAnswer]));

test('9つの骨格タイプを判定する', () => {
  for (const id of TYPE_IDS) assert.equal(classifyType(answersFor(id, 'F')).typeId, id);
});

test('基本6問の全4,096パターンが、指示書の条件と一致する', () => {
  const weights = [2, 2, 2, 1, 1, 1];
  const count: Record<string, number> = {};
  let n = 0;
  for (const a of product<FamilyAnswer>(['S', 'W', 'N', 'X'], 6)) {
    n++;
    // 実装とは別に書いた計算
    const sum = (k: string) => a.reduce((t, v, i) => t + (v === k ? weights[i]! : 0), 0);
    const s = { S: sum('S'), W: sum('W'), N: sum('N') };
    const [first, second] = Object.values(s).sort((x, y) => y - x) as [number, number];
    const valid = a.filter((v) => v !== 'X').length;
    const total = s.S + s.W + s.N;
    const expected = valid < 4 ? 'hold' : first / total >= 0.5 && first - second >= 2 ? Object.entries(s).find(([, v]) => v === first)![0] : 'mix';
    const r = classifyFamily(base(a.join('')));
    assert.equal(r.family ?? r.status, expected, a.join(''));
    assert.equal(r.status === 'decided', r.family !== null);
    assert.deepEqual(r.scores, s);
    const pct = tendencyPercent(r);
    if (total === 0) assert.equal(pct, null);
    else assert.equal(pct!.S + pct!.W + pct!.N, 100);
    count[expected] = (count[expected] ?? 0) + 1;
  }
  assert.equal(n, 4096);
  assert.ok(count.S === count.W && count.W === count.N, '3分類は対称');
  // 有効回答0〜3問は 1+18+135+540 通り
  assert.equal(count.hold, 694);
});

test('境界：有効回答数・50%・2点差', () => {
  assert.equal(classifyFamily(base('SSSXXX')).status, 'hold', '有効3問は保留');
  assert.equal(classifyFamily(base('SSSSXX')).family, 'S', '有効4問');
  assert.equal(classifyFamily(base('SSWXXW')).status, 'mix', '4対3は1点差でミックス');
  assert.equal(classifyFamily(base('SSWNXX')).family, 'S', '4/7・2点差');
  assert.equal(classifyFamily(base('SSWNNW')).status, 'mix', '4/9は50%未満');
  assert.equal(classifyFamily({}).status, 'hold', '未回答');
});

test('追加3問の全64パターン', () => {
  for (const a of product<SubAnswer>([1, 2, 3, 'X'], 3)) {
    const { status, typeId } = classifyType({ base: base('WWWWWW'), sub: { s1: a[0], s2: a[1], s3: a[2] } });
    const valid = a.filter((v) => v !== 'X');
    const win = [1, 2, 3].find((n) => valid.filter((v) => v === n).length >= 2);
    assert.equal(typeId, win ? `W${win}` : null);
    assert.equal(status, valid.length < 2 ? 'hold' : win ? 'decided' : 'mix');
  }
});

test('ミックスのときは追加質問の回答が残っていても細分類しない', () => {
  assert.equal(classifyType({ base: base('SWNSWN'), sub: { s1: 1, s2: 1, s3: 1 } }).typeId, null);
});
