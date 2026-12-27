import { bookingSettings as s, contactSettings as c } from '../data/index.js'
import { lineReady } from './line.js'

// 公式LINEのIDが未設定ならメールで受け付け、メールアドレスもなければデモになります
export const bookingMode = s.mode === 'line' && !lineReady() ? (c.email ? 'mail' : 'demo') : s.mode
// メールの申し込みからはお客様のLINEがわからないため、LINEでの返信は選べません
export const contactMethods = s.contactMethods.filter((m) => m.id !== 'line' || bookingMode !== 'mail')

// オンラインは参加用のリンクを送るため、電話だけの連絡は選べません。選択肢が1つなら、選んだものとして扱います
export const methodsFor = (meet) => contactMethods.filter((m) => meet !== 'online' || m.id !== 'phone')
export const contactOf = (f) => {
  const list = methodsFor(f.meet)
  return list.length === 1 ? list[0] : list.find((m) => m.id === f.contact)
}

export const pad = (n) => String(n).padStart(2, '0')
export const toKey = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
export const fromKey = (k) => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d) }
export const WEEK = ['日', '月', '火', '水', '木', '金', '土']
export const formatDate = (k) => { const d = fromKey(k); return `${d.getMonth() + 1}月${d.getDate()}日（${WEEK[d.getDay()]}）` }

export function dateRange() {
  const t = new Date()
  const day = (n) => new Date(t.getFullYear(), t.getMonth(), t.getDate() + n)
  return { first: day(s.firstDayOffset), last: day(s.lastDayOffset) }
}
export function isOpen(d) {
  const { first, last } = dateRange()
  return d >= first && d <= last && !s.closedWeekdays.includes(d.getDay()) && !s.closedDates.includes(toKey(d))
}
// 予約システムとつなぐときは、ここで空き時間を取得します
export const getSlots = () => s.slots

// 公式LINEやメールで届く申し込みの文章
export const applicationText = (rows) =>
  ['【15分無料相談の申し込み】', ...rows.filter(([, v]) => v).map(([k, v]) => `${k}：${v.replace(/\n/g, ' ')}`)].join('\n')

// 自社サーバーへの送信。api 以外では何も送信しません。
export async function submitBooking(payload) {
  if (s.mode !== 'api') return { demo: true }
  const res = await fetch(s.apiEndpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })
  if (!res.ok) throw new Error('booking failed')
  return { demo: false }
}
