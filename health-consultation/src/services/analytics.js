import { analyticsSettings } from '../data/index.js'

// 計測するイベント
export const EVENTS = {
  home: 'home_view',
  category: 'category_select',
  question: 'question_select',
  answer: 'answer_view',
  cta: 'counseling_tap',
  trainer: 'trainer_select',
  booking: 'booking_view',
  complete: 'booking_complete',
  ask: 'ask_view',
}

// 端末のメモリ内だけの記録。ページを閉じると消えます。
export const eventLog = []

// detail（カテゴリーや悩みのid）は健康に関わる情報なので、外部の sink には渡しません。
// カテゴリー別に集計する場合は、自社サーバーで人数だけを数える形をおすすめします。
export function track(name, detail) {
  const at = new Date().toISOString()
  eventLog.push({ name, at, detail })
  analyticsSettings.sink?.({ name, at })
}
