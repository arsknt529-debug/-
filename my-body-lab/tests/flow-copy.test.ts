import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { test } from 'node:test';
import { BODY_TYPES, HOLD_TYPE, MIX_TYPE } from '../src/data/types.ts';
import { applyAnswer, buildFlow, furthestStep } from '../src/engine/flow.ts';
import type { Step } from '../src/engine/flow.ts';
import { buildResult } from '../src/engine/result.ts';
import type { Answers } from '../src/engine/types.ts';
import { answersFor } from './helpers.ts';

const kinds = (a: Answers) => buildFlow(a).map((s) => s.id).join(' ');
const set = (a: Answers, id: string, value: Parameters<typeof applyAnswer>[2]) => applyAnswer(a, buildFlow(a).find((s) => s.id === id) as Step, value);

test('質問の並び', () => {
  assert.equal(kinds(answersFor('S1', 'F')), 'urgent refer defer q1 q2 q3 q4 q5 q6 s1 s2 s3 A B C D E goal experience minutes equipment result');
});
test('緊急の項目を選ぶと、以降の質問は出ない', () => {
  const a = set(answersFor('S1', 'F'), 'urgent', ['chest']);
  assert.equal(kinds(a), 'urgent URGENT');
  assert.equal(furthestStep(a), 1);
});
test('REFER・DEFERでは運動の希望をたずねない', () => {
  assert.match(kinds(set(answersFor('S1', 'F'), 'refer', 'unknown')), /^urgent refer defer REFER q1 .* E result$/);
  assert.match(kinds(set(answersFor('S1', 'F'), 'defer', ['fever'])), /^urgent refer defer DEFER q1 .* E result$/);
});
test('戻って主分類が変わると、追加質問の回答を消して答え直す', () => {
  let a = answersFor('S1', 'F');
  for (const q of ['q1', 'q2', 'q3', 'q4', 'q5', 'q6']) a = set(a, q, 'W');
  assert.deepEqual(a.sub, {});
  assert.equal(buildFlow(a)[furthestStep(a)]!.id, 's1');
  for (const s of ['s1', 's2', 's3']) a = set(a, s, 3);
  assert.equal(buildResult(a).code, 'W3-F');
  a = set(a, 'q6', 'X');
  assert.equal(buildResult(a).code, 'W3-F', '主分類が同じなら追加質問の回答は残る');
});
test('同点のときだけ希望をたずね、同点でなくなれば希望を消す', () => {
  let a = set(answersFor('S1', 'A'), 'B', 2);
  assert.match(kinds(a), /E fnPreference goal/);
  a = set(a, 'fnPreference', 'B');
  assert.equal(buildResult(a).code, 'S1-B');
  a = set(a, 'B', 0);
  assert.equal(a.fnPreference, undefined);
  assert.equal(buildResult(a).code, 'S1-A');
});
test('回答を反映しても、元の回答は書き換えない', () => {
  const a = answersFor('S1', 'F');
  const before = structuredClone(a);
  set(a, 'q1', 'N');
  assert.deepEqual(a, before);
});

test('骨格タイプの文章に、優劣・筋力・代謝・診断の言葉がない', () => {
  const ng = /太[いっり]|痩せ|やせ|デブ|欠点|弱点|劣|悪い|筋力不足|筋力が(弱|低|な)|代謝|脂肪|病|診断|治|リスク|べき|改善/;
  for (const t of [...Object.values(BODY_TYPES), MIX_TYPE, HOLD_TYPE]) assert.doesNotMatch(JSON.stringify(t), ng, t.name);
});
test('保存・送信・追跡の機能をコードに含まない', () => {
  const root = new URL('../src/', import.meta.url);
  for (const f of readdirSync(root, { recursive: true }) as string[]) {
    if (!f.endsWith('.ts')) continue;
    const code = readFileSync(new URL(f, root), 'utf8').replace(/\/\/.*$/gm, '').replace(/\/\*[\s\S]*?\*\//g, '');
    assert.doesNotMatch(code, /localStorage|sessionStorage|indexedDB|document\.cookie|\bfetch\(|XMLHttpRequest|sendBeacon|WebSocket|console\./, f);
    if (f.startsWith('engine') || f.startsWith('data')) assert.doesNotMatch(code, /\b(document|window|navigator)\.|from '.*\/ui\//, `${f} は画面に依存しない`);
  }
});
test('見出しフォントに、画面の文字がすべて入っている', () => {
  const chars = new Set(readFileSync(new URL('../scripts/font-chars.txt', import.meta.url), 'utf8'));
  for (const dir of ['data', 'ui']) for (const f of readdirSync(new URL(`../src/${dir}/`, import.meta.url))) {
    if (!f.endsWith('.ts')) continue;
    const text = readFileSync(new URL(`../src/${dir}/${f}`, import.meta.url), 'utf8');
    const missing = [...new Set(text)].filter((c) => c > ' ' && !chars.has(c));
    assert.deepEqual(missing, [], `${f}: scripts/font.py を実行してください`);
  }
});
