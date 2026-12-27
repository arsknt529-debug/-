// static/icons/icon.svg から PNG アイコンを作る（図案を変えたときだけ実行）
import { readFile } from 'node:fs/promises';
import { chromium } from 'playwright';
const dir = new URL('../static/icons/', import.meta.url).pathname;
const svg = await readFile(`${dir}icon.svg`, 'utf8');
const browser = await chromium.launch();
for (const [name, size, scale] of [['icon-192', 192, 1], ['icon-512', 512, 1], ['apple-touch-icon', 180, 1], ['maskable-512', 512, 0.86]]) {
  const page = await browser.newPage({ viewport: { width: size, height: size } });
  await page.setContent(`<style>body{margin:0;background:#3f4d38}svg{display:block;width:${size}px;height:${size}px;transform:scale(${scale})}</style>${svg}`);
  await page.screenshot({ path: `${dir}${name}.png` });
}
await browser.close();
