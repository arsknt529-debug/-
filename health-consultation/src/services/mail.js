import { contactSettings as c } from '../data/index.js'

// 申し込みの文章が入ったメールの作成画面を開くURL。送信は、お客様ご自身が押します。
export const mailUrl = (text) =>
  `mailto:${c.email}?subject=${encodeURIComponent('15分無料相談の申し込み')}&body=${encodeURIComponent(text.replace(/\n/g, '\r\n'))}`
