import { categories } from './categories.js'
import { questions } from './questions.js'
import { faq } from './faq.js'
import { answers } from './answers.js'

export * from './settings.js'
export * from './categories.js'
export * from './questions.js'
export * from './faq.js'
export * from './answers.js'
export * from './reviews.js'
export * from './trainers.js'
export * from './stores.js'

export const categoryById = (id) => categories.find((c) => c.id === id)
export const questionById = (id) => questions.find((q) => q.id === id) ?? faq.find((f) => f.id === id)

// 予約の案内より受診の案内を優先する回答（緊急性に関わるもの・健康診断）
export const medicalFirst = (id) => !!answers[id]?.medical?.urgent || questionById(id)?.categoryId === 'checkup'

// 予約画面に引き継ぐ「ご相談内容」の表示用
export function describeConcern(id) {
  const c = categoryById(id)
  if (c) return { category: c.title, text: '詳しくは当日お話しします' }
  const q = questionById(id)
  if (!q) return null
  return { category: categoryById(q.categoryId)?.title ?? 'よくある健康のギモン', text: q.text }
}
