// 全画面・全分岐の動作確認： npm run build のあとに npm run e2e
const { chromium } = require('playwright')
const path = require('path')
const assert = require('assert')
const url = 'file://' + path.resolve(__dirname, '../dist/index.html')
const shots = process.env.SHOTS
;(async () => {
  const d = await import('../src/data/index.js')
  const browser = await chromium.launch()
  const problems = []
  const open = async (width, height = 780) => {
    const ctx = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 1, reducedMotion: 'reduce', locale: 'ja-JP', timezoneId: 'Asia/Tokyo' })
    const p = await ctx.newPage(); p.setDefaultTimeout(8000)
    p.on('pageerror', (e) => problems.push(`${width}px: ${e.message}`))
    p.on('request', (r) => { if (r.method() !== 'GET') problems.push('外部送信: ' + r.url()) })
    await p.goto(url); await p.waitForSelector('h1')
    return p
  }
  const btn = (p, name, exact = true) => p.getByRole('button', { name, exact }).first()
  const pick = (p, name) => p.locator('main > div > ul > li', { hasText: name }).getByRole('button', { name: 'このトレーナーに相談する' })
  const h1 = (p) => p.locator('h1').innerText()
  const layout = async (p, label) => {
    const r = await p.evaluate(() => {
      const w = document.documentElement.clientWidth
      const over = [...document.querySelectorAll('main *, header *')].filter((e) => !e.closest('svg') && e.getBoundingClientRect().width && (e.getBoundingClientRect().right > w + 1 || e.scrollWidth > e.clientWidth + 2 && getComputedStyle(e).display !== 'inline' && !e.querySelector('svg')))
      const small = [...document.querySelectorAll('button, a')].filter((e) => { const b = e.getBoundingClientRect(); return b.height && (b.height < 47.5 || b.width < 40) })
      return { wide: document.documentElement.scrollWidth > w, over: over.slice(0, 3).map((e) => e.outerHTML.slice(0, 120)), small: small.map((e) => e.innerText || e.ariaLabel) }
    })
    if (r.wide || r.over.length) problems.push(`${label}: はみ出し ${r.over}`)
    if (r.small.length) problems.push(`${label}: 小さいボタン ${r.small.slice(0, 3)}`)
  }
  const shot = async (p, n) => { if (shots) { await p.waitForTimeout(150); await p.screenshot({ path: `${shots}/${n}.png`, fullPage: true }) } }

  const flows = async () => {
  // 1. 全カテゴリー・全48件・FAQ：タップして回答 → 相談 → 予約に引き継ぎ
  const p = await open(390)
  let n = 0
  for (const c of d.categories) {
    for (const q of d.questions.filter((q) => q.categoryId === c.id)) {
      await p.evaluate(() => { location.hash = '' }); await btn(p, c.title, false).click()
      assert.equal(await h1(p), 'こんなこと、ありませんか？')
      await btn(p, q.text, false).click()
      await p.waitForFunction((t) => document.querySelector('h1').innerText === t, d.answers[q.id].title)
      await btn(p, 'トレーナーに15分無料で相談する').click()
      const t = d.trainers[n % 5]; await (t ? pick(p, t.name) : btn(p, '担当者におまかせ')).click()
      await p.getByText('担当とご相談内容').waitFor()
      const card = await p.locator('form').innerText()
      assert(card.includes(q.text) && card.includes(c.title) && card.includes(t ? t.name : '担当者におまかせ'), q.id)
      n++
    }
    // カテゴリー末尾の2つのボタン
    await p.evaluate(() => { location.hash = '' }); await btn(p, c.title, false).click()
    await btn(p, '当てはまるものがない').click(); assert((await h1(p)).startsWith('どんな小さなこと'))
    await btn(p, '戻る').click(); await btn(p, '直接トレーナーに相談する').click()
    await btn(p, '担当者におまかせ').click()
    assert((await p.locator('form').innerText()).includes(c.title))
  }
  for (const f of d.faq) {
    await p.evaluate(() => { location.hash = '' }); await btn(p, f.text, false).click()
    await p.waitForFunction((t) => document.querySelector('h1').innerText === t, d.answers[f.id].title)
    await btn(p, 'トレーナーに15分無料で相談する').click(); await btn(p, 'このトレーナーに相談する').click()
    assert((await p.locator('form').innerText()).includes(f.text)); n++
  }
  console.log(`回答 ${n}件：表示・予約への引き継ぎ OK`)

  // トップのトレーナー直通ボタンが、悩みの一覧より先にあり、予約まで進める
  await p.goto('about:blank'); await p.goto(url); await p.waitForSelector('h1')
  const top = async (l) => (await l.boundingBox()).y
  assert(await top(btn(p, 'トレーナーに直接相談する')) < await top(btn(p, 'ダイエット・体型', false)))
  await btn(p, 'トレーナーに直接相談する').click(); await btn(p, 'このトレーナーに相談する').click()
  assert((await p.locator('form').innerText()).includes('当日お話を伺います'))

  // 2. 戻る：位置と選択状態の復元、ブラウザの戻る
  await p.goto('about:blank'); await p.goto(url); await p.waitForSelector('h1')
  await btn(p, '将来の健康', false).scrollIntoViewIfNeeded(); await p.waitForTimeout(100)
  const y = await p.evaluate(() => scrollY); assert(y > 200)
  await btn(p, '将来の健康', false).click(); await p.waitForTimeout(100)
  assert.equal(await p.evaluate(() => scrollY), 0)
  await btn(p, '転倒やケガを予防したい').click(); await p.waitForTimeout(50)
  await btn(p, '戻る').click(); await p.getByText('先ほど選んだお悩み').waitFor()
  await p.goBack(); await p.waitForTimeout(150)
  assert(Math.abs(await p.evaluate(() => scrollY) - y) < 3, '位置が戻らない')
  assert.equal(await p.locator('[aria-current=true]').count(), 1)
  console.log('戻る操作・位置と選択の復元 OK')

  // 3. 予約：未入力エラー → 入力 → 確認 → 修正 → 完了デモ
  await btn(p, 'ダイエット・体型', false).click(); await btn(p, 'お腹周りのお肉が気になる').click()
  await btn(p, 'トレーナーに15分無料で相談する').click()
  assert.equal(await p.locator('main img[alt$=トレーナーの写真]').evaluateAll((l) => l.filter((i) => i.naturalWidth > 0).length), 4); await pick(p, '清水 大智').click(); await p.getByText('担当とご相談内容').waitFor()
  assert.equal(await p.locator('.fixed').count(), 0)
  await btn(p, '入力内容を確認する').click(); assert.equal(await p.locator('form [role=alert]').count(), 6)
  await shot(p, 'booking-errors')
  for (const st of d.stores) { await btn(p, st.name).click(); assert.equal(await p.locator('#f-store [aria-pressed=true]').innerText(), st.name) }
  await p.getByText('担当が変わる場合があります').waitFor(); await btn(p, '清水町伏見').click(); assert.equal(await p.getByText('担当が変わる場合があります').count(), 0)
  await btn(p, '次の月').click(); await p.locator('#f-date button[aria-pressed]:not([disabled])').first().click()
  await btn(p, '14:00').click()
  await p.getByLabel('お名前').fill('米山'); await p.getByText('電話', { exact: true }).click()
  await p.getByLabel('お電話番号').fill('123'); await p.getByLabel('内容を確認し、同意します').check()
  await btn(p, '入力内容を確認する').click(); assert.equal(await p.locator('form [role=alert]').count(), 1)
  await p.getByLabel('お電話番号').fill('０９０-0000-0000'); await btn(p, '入力内容を確認する').click()
  await p.getByRole('heading', { name: '内容をご確認ください' }).waitFor()
  const conf = await p.locator('main').innerText()
  for (const t of ['清水町伏見', '14:00', '清水 大智', '伏見803-4', 'お腹周りのお肉が気になる', '米山 様', '申し込みは送信されません']) assert(conf.includes(t), t)
  await layout(p, '確認'); await shot(p, 'confirm')
  await btn(p, '内容を修正する').click(); assert.equal(await p.getByLabel('お名前').inputValue(), '米山'); assert.equal(await p.locator('#f-store [aria-pressed=true]').innerText(), '清水町伏見')
  await btn(p, '入力内容を確認する').click(); await btn(p, 'この日時で申し込む（デモ）').click()
  await p.getByText('申し込みは送信されていません。').waitFor(); assert((await h1(p)).includes('担当から返信いたしますので')); assert((await p.locator('main').innerText()).includes('清水町伏見')); await layout(p, '完了'); await shot(p, 'done')
  await p.goBack(); await p.waitForTimeout(150)
  assert(!(await p.locator('main').innerText()).includes('米山 様')); console.log('予約デモ OK')

  // 受診を優先する回答では、固定の予約ボタンを出さない
  for (const [id, n] of [['checkup-1', 0], ['posture-2', 0], ['diet-2', 1]]) { await p.evaluate((i) => { location.hash = i }, id); await p.waitForTimeout(80); assert.equal(await p.locator('.fixed').count(), n, id) }

  // 4. 自由質問
  await p.evaluate(() => { location.hash = '' }); await btn(p, 'その他のお悩み・自由に質問する').click()
  await btn(p, '公式LINEで質問を送る（デモ）').click(); await p.getByText('ひと言でも').waitFor()
  const ta = p.getByLabel('ご質問・お悩み')
  for (const t of ['急に胸が痛くて苦しいです', '突然の激しい頭痛があります', '右半分がしびれる']) { await ta.fill(t); await p.locator('[role=alert]').getByText('119').first().waitFor() }
  await ta.fill('もう消えたい'); await p.getByText('0570-064-556').waitFor(); await shot(p, 'ask-mental')
  await ta.fill('最近疲れやすいです'); assert.equal(await p.locator('[role=alert]').count(), 0)
  await btn(p, '公式LINEで質問を送る（デモ）').click(); await p.getByText('質問は送信されていません。').waitFor(); await shot(p, 'ask')
  await btn(p, '直接15分無料で相談する').click(); await btn(p, '担当者におまかせ').click()
  assert.equal(await p.locator('#message').inputValue(), '最近疲れやすいです'); console.log('自由質問 OK')
  assert.equal(await p.evaluate(() => localStorage.length + sessionStorage.length + document.cookie.length), 0)

  // 5. 直接リンク・不正なURL
  for (const [h, t] of [['#confirm', '15分だけ'], ['#done', 'その悩み'], ['#zzz', 'その悩み'], ['#posture-2', '腰に違和感']]) {
    await p.goto('about:blank'); await p.goto(url + h); await p.waitForTimeout(200); assert((await h1(p)).includes(t), h)
  }
  await btn(p, '戻る').click(); await p.getByText('こんなこと').waitFor()

  }
  // 6. レイアウト：全画面 × 5つの幅
  const sizes = async (w) => {
    const q = await open(w)
    for (const id of ['', ...d.categories.map((c) => c.id), ...Object.keys(d.answers), 'trainer', 'booking', 'ask']) {
      await q.evaluate((i) => { location.hash = i }, id); await q.waitForTimeout(20); await layout(q, `${w}px #${id}`)
      if ([320, 375, 1280].includes(w) && ['', 'diet', 'diet-2', 'checkup-4', 'trainer', 'booking'].includes(id)) await shot(q, `${w}-${id || 'home'}`)
    }
    // 最下部で固定ボタンが本文を隠さないか
    await q.evaluate(() => { location.hash = '' }); await q.waitForTimeout(50)
    await q.evaluate(() => scrollTo(0, 1e6)); await q.waitForTimeout(150)
    const gap = await q.evaluate(() => { const f = document.querySelector('.fixed'); return f.inert ? 1 : f.getBoundingClientRect().top - document.querySelector('footer').lastElementChild.getBoundingClientRect().bottom })
    if (gap < 0) problems.push(`${w}px: 固定ボタンが本文に重なる`)
    if (shots && w === 375) { await q.evaluate(() => scrollTo(0, 0)); await q.waitForTimeout(400); await q.screenshot({ path: `${shots}/first.png` }) }
    await q.context().close()
  }
  // 公式LINEのIDを入れた場合：申し込みの文章が入ったトークのURLが開く
  const lineFlow = async () => {
    const fs = require('fs'), tmp = path.join(require('os').tmpdir(), `line-${process.pid}.html`)
    const src = fs.readFileSync(path.resolve(__dirname, '../dist/index.html'), 'utf8'), set = src.replace(/lineOfficialId:\s*(""|''|``)/, 'lineOfficialId:"@test"')
    assert.notEqual(src, set); fs.writeFileSync(tmp, set)
    const p = await open(375)
    await p.context().route('https://line.me/**', (r) => r.fulfill({ body: 'LINE' }))
    await p.goto('file://' + tmp + '#diet-3'); await btn(p, 'トレーナーに15分無料で相談する').click(); await btn(p, '担当者におまかせ').click()
    await btn(p, '清水町玉川').click(); await btn(p, '次の月').click(); await p.locator('#f-date button[aria-pressed]:not([disabled])').first().click(); await btn(p, '10:30').click()
    await p.getByLabel('お名前').fill('米山'); await p.getByText('公式LINE', { exact: true }).click(); await p.getByLabel('内容を確認し、同意します').check(); await btn(p, '入力内容を確認する').click()
    const [pop] = await Promise.all([p.waitForEvent('popup'), p.getByRole('link', { name: 'この日時で申し込む' }).click()])
    const u = decodeURIComponent(pop.url()); for (const t of ['line.me/R/oaMessage/@test/', '清水町玉川', '10:30', 'お腹周りのお肉が気になる', '米山']) assert(u.includes(t), t)
    await p.getByText('担当から返信いたしますので').waitFor(); await layout(p, 'LINE完了'); await shot(p, 'done-line')
    assert(!(await p.locator('main').innerText()).includes('デモ')); fs.unlinkSync(tmp); console.log('公式LINEでの申し込み OK')
  }
  await Promise.all([lineFlow(), flows(), ...[320, 375, 430, 768, 1280].map(sizes)])
  await browser.close()
  if (problems.length) { console.error('問題:\n' + [...new Set(problems)].join('\n')); process.exit(1) }
  console.log('レイアウト（320〜1280px）OK／外部送信・保存なし')
})().catch((e) => { console.error(e); process.exit(1) })
