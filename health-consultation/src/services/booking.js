import { bookingSettings as s } from '../data/index.js'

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

// 予約の確定。demo では何も送信しません。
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
