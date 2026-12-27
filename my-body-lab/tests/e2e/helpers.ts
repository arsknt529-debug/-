import type { AddressInfo } from 'node:net';
import type { Server } from 'node:http';
import { chromium } from 'playwright';
import type { Browser, BrowserContextOptions, Page } from 'playwright';
// @ts-expect-error 型のない開発用スクリプト
import { serve } from '../../scripts/serve.mjs';

export interface Env { browser: Browser; server: Server; url: string }
export async function start(): Promise<Env> {
  const server: Server = await serve(0);
  return { server, url: `http://localhost:${(server.address() as AddressInfo).port}/`, browser: await chromium.launch() };
}
export async function stop({ browser, server }: Env): Promise<void> { await browser.close(); server.closeAllConnections(); server.close(); }

/** ページを開き、外部への通信とエラーを記録する */
export async function open(env: Env, options: BrowserContextOptions = {}) {
  const context = await env.browser.newContext({ viewport: { width: 390, height: 844 }, locale: 'ja-JP', reducedMotion: 'reduce', ...options });
  const page = await context.newPage();
  const requests: string[] = [], errors: string[] = [];
  context.on('request', (r) => requests.push(`${r.method()} ${r.url()}`));
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  await page.goto(env.url);
  return { context, page, requests, errors };
}
export const tap = (page: Page, name: string) => page.getByRole('button', { name, exact: true }).click();
/** 選択肢の n 番目（0始まり）を選ぶ */
export const pick = (page: Page, n: number) => page.locator('.options .option').nth(n).click();
export const heading = (page: Page) => page.locator('h1').innerText();

export async function begin(page: Page, safe = true): Promise<void> {
  await tap(page, 'わたしのカラダを知る');
  if (safe) for (let i = 0; i < 3; i++) await tap(page, 'どれも当てはまらない');
}
/** 安全の確認が済んだ状態から結果まで。family 0=S 1=W 2=N */
export async function complete(page: Page, { family = 0, sub = 0, fn = [0, 0, 0, 0, 0], prefs = [0, 0, 1, 0] } = {}): Promise<void> {
  for (let i = 0; i < 6; i++) await pick(page, family);
  for (let i = 0; i < 3; i++) await pick(page, sub);
  for (const n of [...fn, ...prefs]) await pick(page, n);
}
