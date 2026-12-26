import { contactSettings as c } from '../data/index.js'

// 公式LINEのトーク画面を、質問文が入った状態で開くURL。
// 送信ボタンはお客様ご自身が押すため、勝手に送られることはありません。
export const lineReady = () => c.mode === 'line' && !!c.lineOfficialId
export const lineUrl = (text) =>
  `https://line.me/R/oaMessage/${encodeURIComponent(c.lineOfficialId)}/?${encodeURIComponent(text)}`
