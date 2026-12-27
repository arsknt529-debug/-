import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { devices } from 'playwright';
import type { Page } from 'playwright';
import { begin, complete, heading, open, pick, start, stop, tap } from './helpers.ts';
import type { Env } from './helpers.ts';

let env: Env;
before(async () => { env = await start(); });
after(() => stop(env));

/** 横はみ出しと、小さすぎる押しどころがないか */
async function layoutOk(page: Page, where: string): Promise<void> {
  const r = await page.evaluate(() => ({
    over: [...document.querySelectorAll('#app *')].filter((e) => !e.closest('svg') && e.getBoundingClientRect().right > innerWidth + 0.5).map((e) => e.className || e.tagName),
    small: [...document.querySelectorAll('button, a, summary, label')].filter((e) => { const b = e.getBoundingClientRect(); return b.height > 0 && b.height < 43.5; }).map((e) => e.textContent),
  }));
  assert.deepEqual(r, { over: [], small: [] }, where);
}

const profiles = { 'iPhone SE相当（320px）': { viewport: { width: 320, height: 568 }, hasTouch: true, isMobile: true }, 'iPhone 15': devices['iPhone 15'], 'Pixel 7': devices['Pixel 7'], '横向き': { viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true } };
for (const [name, device] of Object.entries(profiles)) {
  test(`画面表示：${name}`, async () => {
    const { page, context, errors } = await open(env, { ...device });
    await layoutOk(page, 'トップ');
    await begin(page, false);
    await layoutOk(page, '安全');
    await tap(page, 'わからない');
    for (let i = 0; i < 2; i++) await tap(page, 'どれも当てはまらない');
    await layoutOk(page, '案内');
    await page.reload();
    await begin(page);
    for (let i = 0; i < 6; i++) { await layoutOk(page, `基本${i + 1}`); await pick(page, 2); }
    for (let i = 0; i < 3; i++) { await layoutOk(page, `追加${i + 1}`); await pick(page, 0); }
    for (let i = 0; i < 9; i++) { await layoutOk(page, `後半${i + 1}`); await pick(page, i < 5 ? 0 : 2); }
    for (const s of await page.locator('summary').all()) await s.click();
    await layoutOk(page, '結果');
    assert.deepEqual(errors, []);
    await context.close();
  });
}

test('PWA：インストール条件を満たす', async () => {
  const { page, context } = await open(env);
  await page.evaluate(() => navigator.serviceWorker.ready.then(() => null));
  const cdp = await context.newCDPSession(page);
  const { installabilityErrors } = await cdp.send('Page.getInstallabilityErrors');
  // シークレット相当のテスト環境で必ず出る項目だけを除く
  assert.deepEqual(installabilityErrors.map((e) => e.errorId).filter((id) => id !== 'in-incognito'), []);
  const manifest = await cdp.send('Page.getAppManifest');
  assert.deepEqual(manifest.errors, []);
  const sizes = await page.evaluate(async () => {
    const m = await (await fetch('./manifest.webmanifest')).json() as { icons: { src: string; sizes: string }[] };
    return Promise.all(m.icons.map(async (i) => { const img = new Image(); img.src = i.src; await img.decode(); return `${img.naturalWidth}x${img.naturalHeight}` === i.sizes; }));
  });
  assert.deepEqual(sizes, [true, true, true]);
  await context.close();
});

test('PWA：オフラインで開き、結果まで進める。キャッシュは静的ファイルだけ', async () => {
  const { page, context, errors } = await open(env);
  await page.evaluate(() => navigator.serviceWorker.ready.then(() => null));
  await page.waitForFunction(() => navigator.serviceWorker.controller);
  await context.setOffline(true);
  await page.reload();
  assert.equal(await heading(page), 'MY BODY LAB');
  assert.equal(await page.evaluate(() => document.fonts.load('600 20px "Lab Serif"').then((f) => f.length)), 1);
  await begin(page); await complete(page, { family: 1, sub: 2 });
  assert.equal(await heading(page), 'エレガントウェーブ');
  const cached = await page.evaluate(async () => (await Promise.all((await caches.keys()).map(async (k) => (await (await caches.open(k)).keys()).map((r) => new URL(r.url).pathname)))).flat());
  assert.ok(cached.length >= 9 && cached.every((p) => /^\/(index\.html|manifest\.webmanifest|app\.\w+\.js|style\.\w+\.css|icons\/[\w-]+\.(png|svg)|fonts\/[\w.-]+)$/.test(p)), cached.join());
  assert.deepEqual(errors, []);
  await context.close();
});
