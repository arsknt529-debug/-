/**
 * オンライン相談の申し込みメールに、Google Meet のリンクを自動で返信します。
 * 申し込みメールが届く Google アカウントの Apps Script に貼り付けて使います。手順は README.md。
 *
 * 予定が重なる、送り先が食い違うなど、自動で決めないほうがよいものは送らず、担当者に知らせます。
 * 相談内容（健康情報）は、カレンダーにも返信にも書きません。
 */
const CONFIG = {
  subject: '15分無料相談の申し込み', // ページから届くメールの件名
  staffEmail: '', // お知らせの送り先。空なら、このアカウント自身
  minutes: 15,
  firstHour: 7,
  lastHour: 23,
  maxDays: 46, // 何日先までの申し込みを受けるか
  maxPerDay: 20, // 1日に自動で返信する上限（いたずら対策）
}

/** 最初に1回だけ実行します。5分おきに申し込みを確認するようになります。 */
function setup() {
  Calendar.Events.list('primary', { maxResults: 1 }) // カレンダーを使えるかの確認
  ScriptApp.getProjectTriggers().filter((t) => t.getHandlerFunction() === 'checkMail').forEach((t) => ScriptApp.deleteTrigger(t))
  // 設置する前に届いたメールには返信しません
  PropertiesService.getScriptProperties().setProperty('since', String(Date.now()))
  ScriptApp.newTrigger('checkMail').timeBased().everyMinutes(5).create()
}

/** 自動返信を止めます。 */
function stop() {
  ScriptApp.getProjectTriggers().forEach((t) => ScriptApp.deleteTrigger(t))
}

function checkMail() {
  const lock = LockService.getScriptLock()
  if (!lock.tryLock(1000)) return
  try {
    const props = PropertiesService.getScriptProperties()
    const since = Number(props.getProperty('since') || Date.now())
    const me = Session.getEffectiveUser().getEmail().toLowerCase()
    GmailApp.search(`subject:"${CONFIG.subject}" newer_than:3d`, 0, 50).forEach((thread) => thread.getMessages().forEach((m) => {
      const key = 'm_' + m.getId()
      if (m.getDate().getTime() < since || props.getProperty(key)) return
      if (m.getSubject().trim() !== CONFIG.subject || addressOf(m.getFrom()) === me) return
      const a = parseApplication(m.getPlainBody(), m.getDate())
      if (!a.online) return
      // 先に印を付け、途中で失敗しても同じ人へ二重に送らないようにします
      props.setProperty(key, String(Date.now()))
      try {
        const reason = whyNotAuto(a, addressOf(m.getFrom()), new Date()) || (overLimit(props) ? '本日の自動返信の上限に達しました' : '')
        if (reason) return tellStaff(m, reason)
        sendMeet(m, a)
      } catch (e) { tellStaff(m, `自動返信の途中で止まりました。お客様に届いていない可能性があります（${e.message}）`) }
    }))
    cleanUp(props)
  } finally { lock.releaseLock() }
}

const addressOf = (from) => ((from.match(/<([^<>]+)>\s*$/) || [])[1] || from).trim().toLowerCase()

/** 申し込みの文章を読み取ります。年は書かれていないので、届いた日より後の、いちばん近い日とします。 */
function parseApplication(body, received) {
  const get = (k) => { const l = body.split(/\r?\n/).find((x) => x.trim().startsWith(k + '：')); return l ? l.trim().slice(k.length + 1).trim() : '' }
  const a = { online: get('相談のしかた').startsWith('オンライン'), when: get('希望日時'), trainer: get('担当'), name: get('お名前'), email: '', start: null }
  a.email = ((get('連絡方法').match(/[^\s<>]+@[^\s<>]+\.[^\s<>]+/) || [])[0] || '').toLowerCase()
  const t = a.when.match(/(\d{1,2})月(\d{1,2})日.*?(\d{1,2}):(\d{2})/)
  if (t) {
    const two = (n) => String(n).padStart(2, '0')
    const at = (y) => new Date(`${y}-${two(t[1])}-${two(t[2])}T${two(t[3])}:${t[4]}:00+09:00`)
    const y = new Date(received.getTime() + 9 * 3600e3).getUTCFullYear()
    a.hour = Number(t[3])
    a.start = at(y) > received ? at(y) : at(y + 1)
  }
  return a
}

/** 自動で送らないほうがよい理由。問題がなければ空の文字を返します。 */
function whyNotAuto(a, from, now) {
  if (!a.start || isNaN(a.start)) return '希望日時を読み取れませんでした'
  if (a.start <= now || a.start - now > CONFIG.maxDays * 864e5 || a.hour < CONFIG.firstHour || a.hour > CONFIG.lastHour) return '希望日時が、受付できる範囲の外です'
  if (!a.email || a.email !== from) return '入力されたメールアドレスと、送信元のアドレスが違います'
  const end = new Date(a.start.getTime() + CONFIG.minutes * 60e3)
  if (CalendarApp.getDefaultCalendar().getEvents(a.start, end).some((e) => !e.isAllDayEvent())) return '同じ時間に、ほかの予定があります'
  return ''
}

function overLimit(props) {
  const key = 'n_' + Utilities.formatDate(new Date(), 'Asia/Tokyo', 'yyyyMMdd'), n = Number(props.getProperty(key) || 0)
  if (n >= CONFIG.maxPerDay) return true
  props.setProperty(key, String(n + 1))
  return false
}

/** Meet 付きの予定を作り、リンクをお客様へ返信します。 */
function sendMeet(message, a) {
  const end = new Date(a.start.getTime() + CONFIG.minutes * 60e3)
  const event = Calendar.Events.insert({
    summary: `オンライン相談（${a.name || 'お名前なし'} 様）`,
    description: `担当：${a.trainer}\n相談内容は、申し込みのメールをご確認ください。`,
    start: { dateTime: a.start.toISOString(), timeZone: 'Asia/Tokyo' },
    end: { dateTime: end.toISOString(), timeZone: 'Asia/Tokyo' },
    conferenceData: { createRequest: { requestId: message.getId(), conferenceSolutionKey: { type: 'hangoutsMeet' } } },
  }, 'primary', { conferenceDataVersion: 1, sendUpdates: 'none' })
  const link = event.hangoutLink
  if (!link) throw new Error('Meet のリンクが作られませんでした。カレンダーに予定だけが残っています')
  message.reply([
    `${a.name} 様`, '',
    'お申し込みありがとうございます。', 'オンライン相談のご予約を承りました。', '',
    `日時：${a.when}`, `担当：${a.trainer}`, '',
    '▼ 時間になりましたら、こちらを押してご参加ください（Google Meet）', link, '',
    '・スマートフォンでは、Google Meet のアプリが必要な場合があります。',
    '・担当者が参加を許可するまで、少しお待ちいただくことがあります。',
    '・ご都合が悪くなったときは、このメールにご返信ください。', '',
    '株式会社8count 健康の相談窓口', '電話：080-6762-7829',
  ].join('\n'), { name: '株式会社8count 健康の相談窓口' })
}

function tellStaff(message, reason) {
  MailApp.sendEmail(CONFIG.staffEmail || Session.getEffectiveUser().getEmail(), '【要対応】オンライン相談のリンクを自動で送っていません',
    `理由：${reason}\n\n申し込みのメールを確認し、お客様へ直接ご返信ください。\n${message.getThread().getPermalink()}`)
}

function cleanUp(props) {
  const all = props.getProperties()
  Object.keys(all).forEach((k) => {
    if (k.startsWith('m_') && Date.now() - Number(all[k]) > 7 * 864e5) props.deleteProperty(k)
    if (k.startsWith('n_') && k !== 'n_' + Utilities.formatDate(new Date(), 'Asia/Tokyo', 'yyyyMMdd')) props.deleteProperty(k)
  })
}
