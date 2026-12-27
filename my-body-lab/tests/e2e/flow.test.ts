import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { begin, complete, heading, open, pick, start, stop, tap } from './helpers.ts';
import type { Env } from './helpers.ts';

let env: Env;
before(async () => { env = await start(); });
after(() => stop(env));

test('トップから結果まで進み、指示書の順に表示する。通信も保存もしない', async () => {
  const { page, requests, errors, context } = await open(env);
  assert.equal(await heading(page), 'MY BODY LAB');
  await page.evaluate(() => navigator.serviceWorker.ready.then(() => null));
  await page.waitForLoadState('networkidle');
  const loaded = requests.length;
  await begin(page);
  assert.equal(await page.locator('.option .art').count(), 3, '選択肢のイラスト');
  await complete(page, { family: 1, sub: 0, fn: [0, 2, 1, 0, 0] });
  assert.equal(await heading(page), 'フェミニンウェーブ');
  assert.match(await page.locator('.code').innerText(), /W1-B/);
  assert.deepEqual(await page.locator('[data-section]').evaluateAll((els) => els.map((e) => (e as HTMLElement).dataset.section)), ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10']);
  assert.match(await page.locator('[data-section="3"]').innerText(), /ウェーブ\s*100%[\s\S]*診断の確率ではありません/);
  const ids = await page.locator('[data-exercise]').evaluateAll((els) => els.map((e) => (e as HTMLElement).dataset.exercise));
  assert.ok(ids.length >= 3 && new Set(ids).size === ids.length);
  await page.locator('.exercise summary').first().click();
  assert.ok(await page.locator('.exercise .form').first().isVisible());

  assert.equal(requests.length, loaded, `操作中の通信: ${requests.slice(loaded)}`);
  assert.ok(requests.every((r) => r.startsWith(`GET ${env.url}`)), '外部への通信がない');
  const stored = await page.evaluate(async () => ({ l: localStorage.length, s: sessionStorage.length, db: (await indexedDB.databases()).length, h: JSON.stringify(history.state), u: location.href }));
  assert.deepEqual({ ...stored, h: undefined }, { l: 0, s: 0, db: 0, h: undefined, u: env.url });
  assert.match(stored.h, /^\{"step":\d+\}$/);
  assert.equal((await context.cookies()).length, 0);
  assert.deepEqual(errors, []);
  await context.close();
});

test('終了・再読み込みで回答が消え、ブラウザの戻るでも復元しない', async () => {
  const { page, context } = await open(env);
  await begin(page); await complete(page);
  await tap(page, '終了して回答を消す');
  assert.equal(await heading(page), 'MY BODY LAB');
  await page.goBack();
  assert.equal(await heading(page), 'MY BODY LAB');
  await begin(page); await pick(page, 0);
  await page.reload();
  assert.equal(await heading(page), 'MY BODY LAB');
  await page.goBack();
  assert.equal(await heading(page), 'MY BODY LAB');
  await context.close();
});

test('戻って答えを変えると、主分類も追加質問も判定し直す', async () => {
  const { page, context } = await open(env);
  await begin(page);
  for (let i = 0; i < 6; i++) await pick(page, 0);
  assert.equal(await heading(page), '体の表面は、どんな印象ですか？');
  for (let i = 0; i < 6; i++) await tap(page, '戻る');
  assert.equal(await page.locator('.option[aria-pressed="true"]').innerText(), '厚みがあり、立体的');
  await complete(page, { family: 2, sub: 2, fn: [0, 0, 0, 0, 1] });
  assert.equal(await heading(page), 'アクティブナチュラル');
  assert.match(await page.locator('.code').innerText(), /N3-E/);
  await context.close();
});

test('安全の分岐：URGENT・REFER・DEFER・わからない', async () => {
  const { page, context } = await open(env);
  const check = (label: string) => page.getByLabel(label).check();
  await begin(page, false);
  await check('胸の痛み、締めつけられる感じ');
  await tap(page, '選んだ内容で次へ');
  assert.equal(await page.locator('[data-safety]').getAttribute('data-safety'), 'URGENT');
  assert.equal(await page.getByRole('link', { name: '119に電話する' }).getAttribute('href'), 'tel:119');
  assert.equal(await page.getByRole('button', { name: '運動メニューなしで続ける' }).count(), 0);

  for (const [q, label, state, text] of [[1, '妊娠中、または産後', 'REFER', '医師や医療機関'], [2, '熱がある、熱っぽい', 'DEFER', '回復したら'], [0, null, 'REFER', '医師や医療機関']] as const) {
    await page.reload();
    await begin(page, false);
    for (let i = 0; i < 3; i++) {
      if (i !== q) await tap(page, 'どれも当てはまらない');
      else if (label) { await check(label); await tap(page, '選んだ内容で次へ'); }
      else await tap(page, 'わからない');
    }
    assert.equal(await page.locator('[data-safety]').getAttribute('data-safety'), state);
    assert.ok((await page.locator('.notice').innerText()).includes(text));
    await tap(page, '運動メニューなしで続ける');
    await complete(page, { prefs: [] });
    assert.equal(await heading(page), 'クラシックストレート');
    assert.equal(await page.locator('[data-exercise], [data-section="5"], [data-section="6"], [data-section="7"], [data-section="8"]').count(), 0);
    assert.equal(await page.locator('[data-section="safety"]').count(), 1);
  }
  await context.close();
});

test('ミックス・判定保留・同点の希望', async () => {
  const { page, context } = await open(env);
  await begin(page);
  for (const n of [0, 1, 2, 0, 1, 2]) await pick(page, n);
  assert.match(await heading(page), /^腰まわり/, '追加質問は出ない');
  for (const n of [1, 1, 0, 0, 0]) await pick(page, n);
  assert.equal(await heading(page), 'まず大切にしたいのは、どれですか？');
  await tap(page, '背中・肩の負担感');
  for (let i = 0; i < 4; i++) await pick(page, 0);
  assert.equal(await heading(page), 'ミックスタイプ');
  assert.equal(await page.locator('.fn').innerText(), '背中・肩の負担感');
  await tap(page, 'もう一度チェック');
  await begin(page);
  for (let i = 0; i < 6; i++) await pick(page, 3);
  for (let i = 0; i < 5; i++) await pick(page, 3);
  for (let i = 0; i < 4; i++) await pick(page, 0);
  assert.equal(await heading(page), '判定はお休み');
  assert.ok(await page.locator('[data-exercise]').count() > 0);
  await context.close();
});

test('進捗は後戻りしない', async () => {
  const { page, context } = await open(env);
  await begin(page);
  let last = 0;
  for (const n of [0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0]) {
    const now = await page.getByRole('progressbar').evaluate((e) => Number(e.ariaValueNow) / Number(e.ariaValueMax));
    assert.ok(now > last, `${last} → ${now}`);
    last = now;
    await pick(page, n);
  }
  assert.equal(last, 1);
  await context.close();
});

test('キーボードだけで進められる', async () => {
  const { page, context } = await open(env);
  await page.getByRole('button', { name: 'わたしのカラダを知る' }).focus();
  await page.keyboard.press('Enter');
  assert.equal(await page.evaluate(() => document.activeElement?.tagName), 'H1');
  await page.keyboard.press('Tab');
  await page.keyboard.press('Space');
  assert.equal(await page.getByRole('checkbox').first().isChecked(), true);
  await context.close();
});
