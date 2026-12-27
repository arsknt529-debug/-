import assert from 'node:assert/strict';
import { test } from 'node:test';
import { SAFETY_QUESTIONS } from '../src/data/questions.ts';
import { evaluateFunction, topTies } from '../src/engine/function.ts';
import { buildResult } from '../src/engine/result.ts';
import { evaluateSafety } from '../src/engine/safety.ts';
import type { FnAnswer, SafetyAnswer } from '../src/engine/types.ts';
import { FN_IDS, FN_ITEMS, READY, answersFor, product } from './helpers.ts';

const fnOf = (v: readonly (FnAnswer | undefined)[]) => Object.fromEntries(FN_ITEMS.map((id, i) => [id, v[i]]));

test('身体機能6傾向を判定する', () => {
  for (const id of FN_IDS) assert.equal(evaluateFunction(answersFor('S1', id)).primary, id);
});

test('身体機能5問の全1,024パターン', () => {
  const order = ['E', 'D', 'A', 'B', 'C'];
  for (const v of product<FnAnswer>([0, 1, 2, 'X'], 5)) {
    const r = evaluateFunction({ fn: fnOf(v) });
    const score = (id: string) => { const x = v[FN_ITEMS.indexOf(id as 'A')]; return typeof x === 'number' ? x : 0; };
    const ranked = [2, 1].flatMap((n) => order.filter((id) => score(id) === n));
    if (ranked.length) assert.deepEqual([r.primary, r.secondary], [ranked[0], ranked[1] ?? null]);
    else assert.equal(r.primary, v.every((x) => x === 0) ? 'F' : null, v.join());
  }
});

test('同点は本人の希望を優先し、希望は得点差を越えない', () => {
  const fn = fnOf([2, 2, 0, 0, 2]);
  assert.deepEqual(topTies(fn), ['E', 'A', 'B']);
  assert.equal(evaluateFunction({ fn }).primary, 'E');
  assert.equal(evaluateFunction({ fn, fnPreference: null }).primary, 'E');
  assert.deepEqual([evaluateFunction({ fn, fnPreference: 'B' }).primary, evaluateFunction({ fn, fnPreference: 'B' }).secondary], ['B', 'E']);
  assert.equal(evaluateFunction({ fn: fnOf([1, 2, 0, 0, 0]), fnPreference: 'A' }).primary, 'B');
});

test('未回答や不明が混じる0点はFにしない', () => {
  for (const v of [[0, 0, 0, 0, 'X'], ['X', 'X', 'X', 'X', 'X'], [0, 0, 0, 0, undefined]] as const) assert.equal(evaluateFunction({ fn: fnOf(v) }).status, 'hold');
});

test('安全性：全項目・全組み合わせで優先順位を守り、READY以外はメニューを出さない', () => {
  const values: (SafetyAnswer | undefined)[] = ['none', 'unknown', ['x'], [], undefined];
  for (const [urgent, refer, defer] of product(values, 3)) {
    const picked = (a: unknown) => Array.isArray(a) && a.length > 0;
    const expected = picked(urgent) ? 'URGENT'
      : picked(refer) || urgent !== 'none' || refer !== 'none' ? 'REFER'
        : picked(defer) ? 'DEFER' : defer === 'none' ? 'READY' : 'REFER';
    const safety = { urgent, refer, defer };
    assert.equal(evaluateSafety(safety), expected);
    assert.equal(buildResult(answersFor('S1', 'F', { safety })).training !== null, expected === 'READY');
  }
  const expected = { urgent: 'URGENT', refer: 'REFER', defer: 'DEFER' } as const;
  for (const q of SAFETY_QUESTIONS) for (const item of q.items) assert.equal(evaluateSafety({ ...READY, [q.id]: [item.id] }), expected[q.id]);
});
