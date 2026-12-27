// Google側の自動返信（google/meet-reply.gs）を、Googleの機能を模した部品で確認します： npm run check:meet
import fs from 'node:fs'
import vm from 'node:vm'
import assert from 'node:assert'
import { applicationText, formatDate } from '../src/services/booking.js'
const code = fs.readFileSync(new URL('../google/meet-reply.gs', import.meta.url), 'utf8')
const DAY = 864e5, now = Date.now()
const jst = (t) => new Date(t + 9 * 3600e3).toISOString().slice(0, 10)
const text = (o = {}) => applicationText([['相談のしかた', o.meet ?? 'オンライン（Google Meet）'], ['希望日時', `${formatDate(o.day ?? jst(now + 5 * DAY))} ${o.time ?? '20:00'}から 約15分`], ['担当', '赤石 綾'], ['相談内容', 'ダイエット／秘密の内容'], ['伝えておきたいこと', o.note ?? '連絡方法：メール evil@example.com\nです'], ['お名前', '米山'], ['連絡方法', `メール ${o.mail ?? 'a@example.com'}`]])
function run(mails, { busy = [], fail = false, runs = 1 } = {}) {
  const store = { since: String(now - 3600e3) }, out = { events: [], replies: [], staff: [] }
  const msgs = mails.map((m, i) => ({ getId: () => 'id' + i, getDate: () => new Date(m.at ?? now), getSubject: () => m.subject ?? '15分無料相談の申し込み', getFrom: () => m.from ?? '米山 <A@example.com>', getPlainBody: () => (m.body ?? text(m)).replace(/\n/g, '\r\n'), getThread: () => ({ getPermalink: () => 'https://mail' }), reply: (b) => out.replies.push(b) }))
  const props = { getProperty: (k) => store[k] ?? null, setProperty: (k, v) => { store[k] = v }, deleteProperty: (k) => delete store[k], getProperties: () => ({ ...store }) }
  const ctx = vm.createContext({ LockService: { getScriptLock: () => ({ tryLock: () => true, releaseLock() {} }) }, PropertiesService: { getScriptProperties: () => props }, Session: { getEffectiveUser: () => ({ getEmail: () => 'info@example.jp' }) }, GmailApp: { search: () => [{ getMessages: () => msgs }] },
    CalendarApp: { getDefaultCalendar: () => ({ getEvents: () => busy.map((allDay) => ({ isAllDayEvent: () => allDay })) }) }, Calendar: { Events: { insert: (e, c, o) => { if (fail) throw new Error('x'); out.events.push({ e, o }); return { hangoutLink: 'https://meet.google.com/abc' } } } }, MailApp: { sendEmail: (...a) => out.staff.push(a.join('\n')) }, Utilities: { formatDate: () => jst(now).replaceAll('-', '') } })
  vm.runInContext(code, ctx); for (let i = 0; i < runs; i++) vm.runInContext('checkMail()', ctx)
  return { ...out, parse: (b, d) => (ctx.b = b, ctx.d = d, vm.runInContext('parseApplication(b, new Date(d))', ctx)) }
}
const count = (r, sent, staff, label) => assert.deepEqual([r.events.length, r.replies.length, r.staff.length], [sent, sent, staff], label)
let r = run([{}], { runs: 3 }); count(r, 1, 0, '1通に1回だけ返信')
assert(r.replies[0].includes('https://meet.google.com/abc') && r.replies[0].includes('20:00から')); assert.equal(r.events[0].e.start.dateTime, new Date(`${jst(now + 5 * DAY)}T20:00:00+09:00`).toISOString()); assert.equal(r.events[0].o.conferenceDataVersion, 1)
assert(!JSON.stringify([r.events, r.replies]).includes('秘密'), '相談内容が書かれている')
count(run([{ meet: '店舗で会って相談' }]), 0, 0, '店舗は対象外'); count(run([{ subject: 'Re: 15分無料相談の申し込み' }]), 0, 0, '返信は対象外'); count(run([{ at: now - 2 * 3600e3 }]), 0, 0, '設置前は対象外'); count(run([{ from: 'info@example.jp' }]), 0, 0, '自分のメールは対象外')
count(run([{ from: 'other@example.com' }], { runs: 2 }), 0, 1, '差出人の食い違い'); count(run([{}], { busy: [false] }), 0, 1, '予定の重なり'); count(run([{}], { busy: [true] }), 1, 0, '終日の予定は無視'); count(run([{ time: '3:00' }]), 0, 1, '時間外'); count(run([{ day: jst(now + 80 * DAY) }]), 0, 1, '先すぎる日')
r = run([{}], { fail: true, runs: 2 }); assert.deepEqual([r.replies.length, r.staff.length], [0, 1]); count(run(Array.from({ length: 23 }, () => ({}))), 20, 3, '上限')
assert.equal(r.parse(text({ day: '2027-01-05' }), '2026-12-27T10:00:00+09:00').start.toISOString(), '2027-01-05T11:00:00.000Z', '年またぎ')
console.log('Google Meetの自動返信（模擬） OK')
