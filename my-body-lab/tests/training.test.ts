import assert from 'node:assert/strict';
import { test } from 'node:test';
import { EXERCISES, EXERCISE_LIST, FN_LIMITS, FN_PRIORITY, GOAL_PRIORITY, LEVEL } from '../src/data/exercises.ts';
import { EQUIPMENTS, EXPERIENCES, GOALS, TIMES } from '../src/data/questions.ts';
import { buildResult } from '../src/engine/result.ts';
import type { FnAnswer } from '../src/engine/types.ts';
import { FN_IDS, FN_ITEMS, TYPE_IDS, answersFor, product } from './helpers.ts';

const v = <T>(q: { options: readonly { value: T }[] }) => q.options.map((o) => o.value);

test('54通りの組み合わせが、それぞれの結果になる', () => {
  const codes = new Set<string>(), titles = new Set<string>();
  for (const t of TYPE_IDS) for (const f of FN_IDS) {
    const r = buildResult(answersFor(t, f));
    assert.equal(r.code, `${t}-${f}`);
    assert.ok(r.training!.items.length > 0);
    codes.add(r.code!); titles.add(r.title);
  }
  assert.equal(codes.size, 54);
  assert.equal(titles.size, 54);
  assert.equal(buildResult(answersFor('S2', 'A')).title, 'ソフトストレート × 腰まわりの負担感');
});

test('骨格タイプは運動の選定に影響しない', () => {
  for (const f of FN_IDS) {
    const plans = TYPE_IDS.map((t) => JSON.stringify(buildResult(answersFor(t, f)).training));
    assert.equal(new Set(plans).size, 1);
  }
});

test('種目データ：15種目・必須項目・参照先', () => {
  assert.equal(EXERCISE_LIST.length, 15);
  assert.equal(new Set(EXERCISE_LIST.map((e) => e.name)).size, 15);
  for (const e of EXERCISE_LIST) {
    assert.ok(e.form.length >= 3 && e.breathing && e.purpose && e.caution && 'videoUrl' in e, e.id);
    const alt = EXERCISES[e.alternative];
    assert.ok(alt && alt.id !== e.id && alt.difficulty <= e.difficulty && alt.setup.home, `${e.id} の代替`);
  }
  for (const list of [...Object.values(FN_PRIORITY), ...Object.values(GOAL_PRIORITY)]) assert.equal(new Set(list).size, list.length);
  const used = new Set([...Object.values(FN_PRIORITY), ...Object.values(GOAL_PRIORITY)].flat());
  assert.equal(used.size, 15, 'どの種目も、いずれかの条件で選ばれる');
});

// 身体機能1,024通りすべてと、目的6×経験3×時間3×器具3 の全条件（約16万通り）
test('全条件：重複なし・時間内・器具と難易度と制限を守る', () => {
  const chosen = new Set<string>();
  const seen = new Set<string>();
  for (const fnValues of product<FnAnswer>([0, 1, 2, 'X'], 5)) {
    const fn = Object.fromEntries(FN_ITEMS.map((id, i) => [id, fnValues[i]]));
    for (const goal of v(GOALS)) for (const experience of v(EXPERIENCES)) for (const minutes of v(TIMES)) for (const equipment of v(EQUIPMENTS)) {
      const p = buildResult(answersFor('S1', 'F', { fn, goal, experience, minutes, equipment })).training!;
      const label = () => `${fnValues} ${goal} ${experience} ${minutes} ${equipment}`;
      if (p.items.length < (minutes === 5 ? 2 : 3)) assert.fail(`種目が少ない ${label()} ${p.items.length}`);
      if (minutes > 5 && !p.items.some((i) => EXERCISES[i.id].phase === 'strength')) assert.fail(`筋力の種目がない ${label()}`);
      if (p.estimatedMinutes < minutes * 0.5) assert.fail(`時間が余りすぎる ${label()} ${p.estimatedMinutes}分`);
      const key = JSON.stringify([p, equipment, fn]);
      if (seen.has(key)) continue;
      for (const w of p.weeks) {
        if (w.estimatedMinutes > minutes) assert.fail(`時間超過 ${label()} 第${w.week}週 ${w.estimatedMinutes}`);
        if (new Set(w.items.map((i) => i.id)).size !== w.items.length) assert.fail(`重複 ${label()}`);
      }
      for (const i of p.items) {
        chosen.add(i.id);
        for (const id of i.alternative ? [i.id, i.alternative] : [i.id]) {
          const e = EXERCISES[id];
          if (!e.setup[equipment] || e.difficulty > LEVEL[experience]) assert.fail(`使えない種目 ${id} ${label()}`);
          if (FN_LIMITS.some((l) => { const s = fn[l.fn]; return typeof s === 'number' && s >= l.minScore && l.exclude.includes(id); })) assert.fail(`制限違反 ${id} ${label()}`);
        }
      }
    }
  }
  assert.equal(chosen.size, 15);
});

test('目的・経験・時間・器具を変えるとメニューが変わる', () => {
  const plan = (over: object) => JSON.stringify(buildResult(answersFor('S1', 'F', { goal: 'backShoulder', experience: 'occasional', minutes: 15, equipment: 'gym', ...over })).training);
  assert.equal(new Set(v(GOALS).map((goal) => plan({ goal }))).size, 6);
  assert.equal(new Set(v(EXPERIENCES).map((experience) => plan({ experience }))).size, 3);
  assert.equal(new Set(v(TIMES).map((minutes) => plan({ minutes }))).size, 3);
  assert.notEqual(plan({ equipment: 'home' }), plan({ equipment: 'gym' }));
  assert.ok(plan({ equipment: 'band' }).includes('rowing') && !plan({ equipment: 'home' }).includes('rowing'));
});

test('4週間：2週目は増え、3週目は2週目以上、4週目は第1週に戻る', () => {
  const { weeks, schedule, frequency } = buildResult(answersFor('S1', 'F', { minutes: 30 })).training!;
  const volume = (n: number) => weeks[n]!.items.reduce((t, i) => t + i.reps * i.sets, 0);
  assert.ok(volume(1) > volume(0) && volume(2) >= volume(1));
  assert.deepEqual(weeks[3]!.items, weeks[0]!.items);
  assert.equal(schedule.filter((d) => d === 'training').length, frequency);
  schedule.forEach((d, i) => assert.ok(!(d === 'training' && schedule[(i + 1) % 7] === 'training'), '運動日は連続しない'));
});

test('ミックス・判定保留でも、安全を確認できていればメニューを出す', () => {
  const mix = buildResult(answersFor('S1', 'F', { base: { q1: 'S', q2: 'W', q3: 'N', q4: 'S', q5: 'W', q6: 'N' } }));
  assert.deepEqual([mix.type.status, mix.code, mix.training !== null], ['mix', null, true]);
  const hold = buildResult(answersFor('S1', 'F', { base: {}, fn: {} }));
  assert.deepEqual([hold.type.status, hold.fn.status, hold.training !== null], ['hold', 'hold', true]);
});
