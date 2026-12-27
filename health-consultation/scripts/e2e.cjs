// 全画面・全分岐の動作確認： npm run build のあとに npm run e2e
const { chromium } = require('playwright')
const path = require('path'), fs = require('fs'), os = require('os')
const assert = require('assert')
const file = path.resolve(__dirname, '../dist/index.html')
const url = 'file://' + file
const shots = process.env.SHOTS
;(async () => {
  const d = await import('../src/data/index.js')
  const browser = await chromium.launch()
  const problems = []
  const open = async (width, height = 780) => {
    const ctx = await browser.newContext({ viewport: { width, height }, reducedMotion: 'reduce', locale: 'ja-JP', timezoneId: 'Asia/Tokyo' })
    const p = await ctx.newPage(); p.setDefaultTimeout(8000)
    p.on('pageerror', (e) => problems.push(`${width}px: ${e.message}`))
    p.on('request', (r) => { if (r.method() !== 'GET') problems.push('外部送信: ' + r.url()) })
    await p.goto(url); await p.waitForSelector('h1')
    return p
  }
  const fresh = async (p, hash = '') => { await p.goto('about:blank'); await p.goto(url + hash); await p.waitForSelector('h1') }
  const btn = (p, name) => p.getByRole('button', { name, exact: true }).first()
  const ONLINE = /おうちから.*オンライン/, STORE = /お近くの店舗で.*会って/ // 相談のしかたの2択
  const pick = (p, name) => p.locator('main > div > ul > li', { hasText: name }).getByRole('button', { name: 'このトレーナーに相談する' })
  const inView = (p, name) => btn(p, name).evaluate((e) => { const r = e.getBoundingClientRect(); return r.top >= 0 && r.bottom <= innerHeight })
  const day = (p) => p.locator('#f-date button[aria-pressed]:not([disabled])').first()
  const layout = async (p, label) => {
    const r = await p.evaluate(() => {
      const w = document.documentElement.clientWidth
      const over = [...document.querySelectorAll('main *, header *')].filter((e) => !e.closest('svg') && e.tagName !== 'IMG' && e.getBoundingClientRect().width && (e.getBoundingClientRect().right > w + 1 || (e.scrollWidth > e.clientWidth + 2 && getComputedStyle(e).display !== 'inline' && !e.querySelector('svg, img'))))
      const small = [...document.querySelectorAll('button, a')].filter((e) => { const b = e.getBoundingClientRect(); return b.height && (b.height < 47.5 || b.width < 40) })
      return { wide: document.documentElement.scrollWidth > w, over: over.slice(0, 3).map((e) => e.outerHTML.slice(0, 120)), small: small.map((e) => e.innerText || e.ariaLabel) }
    })
    if (r.wide || r.over.length) problems.push(`${label}: はみ出し ${r.over}`)
    if (r.small.length) problems.push(`${label}: 小さいボタン ${r.small.slice(0, 3)}`)
  }
  const shot = async (p, n) => { if (shots) { await p.waitForTimeout(150); await p.screenshot({ path: `${shots}/${n}.png`, fullPage: true }) } }

  // 1. 8項目 × 細かい選択肢 → トレーナー → 予約への引き継ぎ
  const choices = async (list) => {
    const p = await open(390)
    for (const c of list) for (const [i, text] of c.options.entries()) {
      await fresh(p); await btn(p, c.title).click(); await p.getByText(c.ask).waitFor()
      await btn(p, text).click(); await p.getByText(`${c.title}／${text}`).waitFor()
      await p.waitForTimeout(400); assert(await inView(p, ONLINE), `${c.id}: 相談ボタンが見える位置に来ない`)
      await btn(p, i % 2 ? STORE : ONLINE).click(); await p.getByText(i % 2 ? '相談のしかた：店舗で会って相談' : '相談のしかた：オンライン').waitFor()
      await p.getByText(`${c.title}／${text}`).waitFor()
      const t = [...d.trainers.filter((x) => !x.paused), null][i % 4]; await (t ? pick(p, t.name) : btn(p, '担当者におまかせ')).click()
      const card = await p.locator('form').innerText()
      assert(card.includes(c.title) && card.includes(text) && card.includes(t ? t.name : '担当者におまかせ'), `${c.id}-${i}`)
    }
  }

  const flows = async () => {
    const p = await open(390)
    // 2. 3部構成だけになっていること
    assert.equal(await p.locator('main h2').count(), 3); assert.equal(await p.locator('main button').count(), 12)
    // 上部の2つの入り口：バナーは選択欄へ、右上の無料相談はトレーナー選びへ
    assert(await inView(p, '無料相談')); await p.getByRole('button', { name: /相談したいことを選ぶ/ }).click(); await p.waitForTimeout(200)
    assert(await inView(p, 'ダイエット') && await inView(p, '姿勢改善'), 'バナーで選択欄へ移動しない')
    await fresh(p); await btn(p, '無料相談').click(); await p.waitForTimeout(200); assert(await inView(p, ONLINE) && await inView(p, STORE), '無料相談で2択へ移動しない')
    const all = await p.locator('main').innerText(); for (const t of ['本社', '所在地', 'ギモン', '質問']) assert(!all.includes(t), t)
    const bg = () => p.locator('main section').first().locator('img').evaluate((i) => i.naturalWidth && i.src.length); const gym = await bg(); assert(gym > 0, 'ジムの写真がない')
    await btn(p, '食事・栄養').click(); await p.waitForTimeout(150); const cafe = await bg(); assert(cafe > 0 && cafe !== gym, 'カフェの写真に替わらない'); await btn(p, '選び直す').click(); await btn(p, 'ダイエット').waitFor()
    // 選ばずに相談
    await fresh(p)
    await btn(p, STORE).click(); await btn(p, '担当者におまかせ').click()
    assert((await p.locator('form').innerText()).includes('当日お話を伺います'))
    // 3. 選び直し・戻る
    await fresh(p); await btn(p, 'ダイエット').click(); await btn(p, '選び直す').click(); await btn(p, '慢性痛').click()
    await p.getByText('先に医療機関を受診').waitFor(); await btn(p, '腰').click(); await p.waitForTimeout(400)
    const y = await p.evaluate(() => scrollY)
    await btn(p, STORE).click(); await btn(p, '戻る').click(); await p.waitForTimeout(150)
    assert(Math.abs(await p.evaluate(() => scrollY) - y) < 3, '位置が戻らない'); assert.equal(await btn(p, '腰').getAttribute('aria-pressed'), 'true')
    await p.goBack(); await btn(p, '姿勢改善').waitFor(); assert.equal(await btn(p, '慢性痛').getAttribute('aria-pressed'), 'true')
    console.log('3部構成・選び直し・戻る操作 OK')

    // 4. 予約デモ
    await fresh(p); await btn(p, 'ダイエット').click(); await btn(p, '大幅に減量したい').click(); await btn(p, STORE).click()
    assert.equal(await p.locator('main img[alt$=トレーナーの写真]').evaluateAll((l) => l.filter((i) => i.naturalWidth > 0).length), 4)
    assert.equal(await btn(p, 'このトレーナーに相談する').count(), 1); assert.equal(await pick(p, '山田 健太').count(), 0); await p.getByText('現在、新規受付を休止しています').waitFor(); assert(!(await p.locator('main').innerText()).includes('鈴木'))
    await pick(p, '清水 大智').click(); await p.getByText('担当とご相談内容').waitFor()
    assert(await p.locator('main img[alt*=カフェスペース]').evaluate((i) => i.naturalWidth > 0))
    await btn(p, '入力内容を確認する').click(); assert.equal(await p.locator('form [role=alert]').count(), 6); await shot(p, 'booking-errors')
    for (const st of d.stores) { await btn(p, st.name).click(); assert.equal(await p.locator('#f-store [aria-pressed=true]').innerText(), st.name) }
    await p.getByText('担当が変わる場合があります').waitFor(); await btn(p, '清水町伏見').click(); assert.equal(await p.getByText('担当が変わる場合があります').count(), 0)
    assert.equal(await p.locator('a[href="tel:08067627829"]').count(), 1); assert.equal(await p.getByText('公式LINE', { exact: true }).count(), 0)
    await btn(p, '次の月').click(); await day(p).click()
    const month = await p.locator('#f-date button[aria-pressed]').evaluateAll((l) => [l.length, l.filter((b) => !b.disabled).length]); assert(month[1] >= Math.min(14, month[0]), '休みの日がある')
    const times = await p.locator('#f-time button').allInnerTexts(); assert.equal(times.length, 17); assert.equal(times[0], '7:00'); assert.equal(times.at(-1), '23:00')
    for (const t of times) { await btn(p, t).click(); assert.equal(await btn(p, t).getAttribute('aria-pressed'), 'true') }
    await btn(p, '14:00').click()
    await p.getByLabel('お名前').fill('米山'); await p.getByText('電話', { exact: true }).click()
    await p.getByLabel('お電話番号').fill('123'); await p.getByLabel('内容を確認し、同意します').check()
    for (const t of ['急に胸が痛くて苦しいです', '突然の激しい頭痛があります', '右半分がしびれる']) { await p.locator('#message').fill(t); await p.locator('[role=alert]').getByText('119').first().waitFor() }
    await p.locator('#message').fill('もう消えたい'); await p.getByText('0570-064-556').waitFor()
    await p.locator('#message').fill('運動は苦手です')
    await btn(p, '入力内容を確認する').click(); assert.equal(await p.locator('form [role=alert]').count(), 1)
    await p.getByLabel('お電話番号').fill('０９０-0000-0000'); await btn(p, '入力内容を確認する').click()
    await p.getByRole('heading', { name: '内容をご確認ください' }).waitFor()
    const conf = await p.locator('main').innerText()
    for (const t of ['清水町伏見', '伏見803-4', '14:00', '清水 大智', '大幅に減量したい', '米山 様', '運動は苦手です', 'メールで申し込む']) assert(conf.includes(t), t)
    await layout(p, '確認'); await shot(p, 'confirm')
    await btn(p, '内容を修正する').click(); assert.equal(await p.getByLabel('お名前').inputValue(), '米山')
    await btn(p, '入力内容を確認する').click(); const link = p.getByRole('link', { name: 'メールで申し込む' }), href = await link.getAttribute('href')
    assert(href.startsWith('mailto:info@xcountfit.com?')); const body = decodeURIComponent(href)
    for (const t of ['清水町伏見', '14:00から', '清水 大智', '大幅に減量したい', '米山', '運動は苦手です', '電話 ０９０']) assert(body.includes(t), 'メール: ' + t)
    await link.click(); await p.getByText('まだ送信されていません').waitFor(); assert((await p.locator('h1').innerText()).includes('メールの送信ボタンで'))
    assert.equal(await p.getByRole('link', { name: 'メールをもう一度開く' }).getAttribute('href'), href); assert.equal(await p.locator('a[href="tel:08067627829"]').count(), 1); await p.getByText('info@xcountfit.com', { exact: true }).waitFor()
    await p.context().grantPermissions(['clipboard-read', 'clipboard-write']); await btn(p, '申し込みの内容をコピー').click(); await p.getByText('コピーしました。').waitFor(); assert((await p.evaluate(() => navigator.clipboard.readText())).includes('清水町伏見'))
    assert(!(await p.locator('main').innerText()).includes('デモ'))
    await layout(p, '完了'); await shot(p, 'done')
    await p.goBack(); await p.waitForTimeout(150); assert(!(await p.locator('main').innerText()).includes('米山 様'))
    assert.equal(await p.evaluate(() => localStorage.length + sessionStorage.length + document.cookie.length), 0)
    // 直接リンク・不正なURL
    for (const [h, t] of [['#confirm', '15分だけ'], ['#done', 'その悩み'], ['#diet-3', 'その悩み'], ['#pain', 'その悩み']]) { await fresh(p, h); await p.waitForTimeout(150); assert((await p.locator('h1').innerText()).includes(t), h) }
    await p.getByText('どこがつらいですか？').waitFor(); await btn(p, '選び直す').click(); await btn(p, '姿勢改善').waitFor()
    console.log('メールでの申し込み・電話・直接リンク OK')
  }

  // 自由記入：選ばずに書く・選んだうえで書く → 申し込みまで引き継ぐ
  const own = async () => {
    const p = await open(375), NOTE = '孫と走れる身体になりたい'
    await p.getByLabel('この中にないお悩みは').fill('   '); assert.equal(await btn(p, 'この内容で相談する').count(), 0)
    await p.locator('#own').fill('急に胸が痛い'); await p.locator('[role=alert]').getByText('119').first().waitFor()
    await p.locator('#own').fill(NOTE); assert.equal(await p.locator('[role=alert]').count(), 0); await layout(p, '記入'); await shot(p, 'own')
    await btn(p, 'この内容で相談する').click(); await p.waitForTimeout(300); assert(await inView(p, ONLINE)); await p.getByText(`そのほかのお悩み／${NOTE}`).waitFor()
    await btn(p, STORE).click(); await btn(p, '担当者におまかせ').click(); let f = await p.locator('form').innerText(); assert(f.includes('そのほかのお悩み') && f.includes(NOTE))
    await btn(p, '悩みを選び直す').click(); await btn(p, 'ダイエット').click(); assert.equal(await p.getByLabel('当てはまるものがないときは').inputValue(), NOTE)
    await btn(p, '長期でじっくり').click(); await p.waitForTimeout(400); await btn(p, STORE).click(); await btn(p, '担当者におまかせ').click()
    await btn(p, '清水町玉川').click(); await btn(p, '次の月').click(); await day(p).click(); await btn(p, '7:00').click(); await p.getByLabel('お名前').fill('米山'); await p.getByText('メール', { exact: true }).click(); await p.getByLabel('メールアドレス').fill('a@example.com'); await p.getByLabel('内容を確認し、同意します').check()
    await btn(p, '入力内容を確認する').click(); await p.getByRole('heading', { name: '内容をご確認ください' }).waitFor(); f = await p.locator('main').innerText(); assert(f.includes('長期でじっくり') && f.includes(NOTE))
    await btn(p, '内容を修正する').click(); await btn(p, '内容を伝えない').click(); assert(!(await p.locator('form').innerText()).includes(NOTE))
    console.log('自由記入 → 申し込みへの引き継ぎ OK')
  }
  // オンライン：左側・広い・店舗を聞かない → メールまで引き継ぐ。途中で店舗へ切り替えられる
  const online = async () => {
    const p = await open(375); const [l, r] = [await btn(p, ONLINE).boundingBox(), await btn(p, STORE).boundingBox()]
    assert(l.x + l.width < r.x && l.width > r.width && Math.abs(l.y - r.y) < 1, 'オンラインが左の広い側にない')
    // LINEの中で開いたときのような、縦の短い画面でも、悩みを選ぶと2択が全部見える
    await p.setViewportSize({ width: 375, height: 640 }); await btn(p, '慢性痛').click(); await btn(p, '腰').click(); await p.waitForTimeout(500)
    assert(await inView(p, ONLINE) && await inView(p, STORE), '短い画面で2択が隠れる'); await shot(p, 'short'); await p.setViewportSize({ width: 375, height: 780 }); await fresh(p)
    await btn(p, ONLINE).click(); await pick(p, '赤石 綾').click(); assert.equal(await p.locator('#f-store').count(), 0); assert.equal(await btn(p, 'オンライン').getAttribute('aria-pressed'), 'true')
    await btn(p, '店舗で会う').click(); await btn(p, '清水町玉川').click(); await btn(p, 'オンライン').click()
    await btn(p, '次の月').click(); await day(p).click(); await btn(p, '20:00').click(); await p.getByLabel('お名前').fill('米山'); await p.getByLabel('内容を確認し、同意します').check()
    assert.equal(await p.getByText('電話', { exact: true }).count(), 0); await btn(p, '入力内容を確認する').click(); await p.getByText('メールアドレスをご確認ください。').waitFor()
    await btn(p, '店舗で会う').click(); await p.getByText('電話', { exact: true }).click(); await p.getByLabel('お電話番号').fill('09000000000'); await btn(p, 'オンライン').click(); assert.equal(await p.getByLabel('メールアドレス').inputValue(), '')
    await p.getByLabel('メールアドレス').fill('a@example.com')
    await btn(p, '入力内容を確認する').click(); await p.getByRole('heading', { name: '内容をご確認ください' }).waitFor(); const c = await p.locator('main').innerText(); assert(c.includes('オンライン') && c.includes('Google Meet') && !c.includes('玉川')); await layout(p, 'オンライン確認')
    const body = decodeURIComponent(await p.getByRole('link', { name: 'メールで申し込む' }).getAttribute('href')); assert(body.includes('相談のしかた：オンライン') && body.includes('20:00から') && body.includes('赤石 綾') && !body.includes('玉川') && body.includes('連絡方法：メール a@example.com'), body)
    await p.getByRole('link', { name: 'メールで申し込む' }).click(); await p.getByText('オンライン相談は、Google Meetで行います。').waitFor(); await layout(p, 'オンライン完了')
    await fresh(p, '#booking'); await btn(p, '入力内容を確認する').click(); await p.getByText('相談のしかたを選んでください。').waitFor(); assert.equal(await p.locator('form [role=alert]').count(), 6)
    console.log('オンラインと店舗の2択 → 申し込みへの引き継ぎ OK')
  }
  // 動きをつけた状態で、最後にはすべて見えていること
  const motion = async () => {
    const ctx = await browser.newContext({ viewport: { width: 375, height: 780 } }), p = await ctx.newPage(); p.on('pageerror', (e) => problems.push(e.message))
    await p.goto(url); await p.waitForSelector('h1'); assert.equal((await p.locator('h1').innerText()).replace(/\s/g, ''), 'その悩み、誰に相談していますか？')
    const hidden = () => p.evaluate(() => [...document.querySelectorAll('main :is(h1 span, h2, p, li, label, button, .team-photo)')].filter((e) => { let o = 1; for (let n = e; n; n = n.parentElement) o *= getComputedStyle(n).opacity; return o < 0.45 }).map((e) => e.className || e.innerText))
    assert((await hidden()).length > 0, '動きがない')
    await p.waitForTimeout(6400); for (let y = 0; y < 2600; y += 400) { await p.mouse.wheel(0, 400); await p.waitForTimeout(150) }
    await p.waitForTimeout(3000); assert.deepEqual(await hidden(), []); assert(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
    await btn(p, '姿勢改善').click(); await p.waitForTimeout(1800); assert.deepEqual(await hidden(), []); await btn(p, '反り腰').click(); await p.waitForTimeout(3000); assert(await inView(p, ONLINE)); assert.deepEqual(await hidden(), [])
    console.log('トップの動き OK')
  }

  // 5. 公式LINEのIDを入れた場合：申し込みの文章が入ったトークのURLが開く
  const lineFlow = async () => {
    const tmp = path.join(os.tmpdir(), `line-${process.pid}.html`)
    const src = fs.readFileSync(file, 'utf8'), set = src.replace(/lineOfficialId:\s*(""|''|``)/, 'lineOfficialId:"@test"')
    assert.notEqual(src, set); fs.writeFileSync(tmp, set)
    const p = await open(375); await p.context().route('https://line.me/**', (r) => r.fulfill({ body: 'LINE' }))
    await p.goto('file://' + tmp + '#diet'); await btn(p, 'シルエットを変えたい').click(); await btn(p, STORE).click(); await btn(p, '担当者におまかせ').click()
    await btn(p, '清水町玉川').click(); await btn(p, '次の月').click(); await day(p).click(); await btn(p, '23:00').click()
    await p.getByLabel('お名前').fill('米山'); await p.getByText('公式LINE', { exact: true }).click(); await p.getByLabel('内容を確認し、同意します').check(); await btn(p, '入力内容を確認する').click()
    const [pop] = await Promise.all([p.waitForEvent('popup'), p.getByRole('link', { name: 'この日時で申し込む' }).click()])
    const u = decodeURIComponent(pop.url()); for (const t of ['line.me/R/oaMessage/@test/', '清水町玉川', '23:00', 'シルエットを変えたい', '米山']) assert(u.includes(t), t)
    await p.getByText('担当から返信いたしますので').waitFor(); await layout(p, 'LINE完了')
    assert(!(await p.locator('main').innerText()).includes('デモ')); fs.unlinkSync(tmp); console.log('公式LINEでの申し込み OK')
  }

  // 6. レイアウト：全画面 × 5つの幅
  const sizes = async (w) => {
    const p = await open(w); await p.evaluate(() => document.fonts.ready)
    for (const id of ['', ...d.categories.map((c) => c.id), 'trainer', 'booking']) {
      await fresh(p, '#' + id); await p.waitForTimeout(60); await layout(p, `${w}px #${id}`)
      if (['', 'diet', 'food', 'trainer', 'booking'].includes(id)) await shot(p, `${w}-${id || 'home'}`)
    }
  }
  const half = d.categories.length / 2
  await Promise.all([choices(d.categories.slice(0, half)), choices(d.categories.slice(half)), flows(), own(), online(), motion(), lineFlow(), ...[320, 375, 430, 768, 1280].map(sizes)])
  console.log(`悩みの選択 ${d.categories.reduce((n, c) => n + c.options.length, 0)}通り → 予約への引き継ぎ OK`)
  await browser.close()
  if (problems.length) { console.error('問題:\n' + [...new Set(problems)].join('\n')); process.exit(1) }
  console.log('レイアウト（320〜1280px）OK／外部送信・保存なし')
})().catch((e) => { console.error(e); process.exit(1) })
