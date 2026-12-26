// データの抜け・重複・文字数を確認します： npm run check
import * as d from '../src/data/index.js'
const errs = []
const need = [...d.questions, ...d.faq]
if (d.categories.length !== 8) errs.push('カテゴリーが8件ではありません')
if (d.questions.length !== 48) errs.push('悩みが48件ではありません')
const seen = new Map()
const lens = need.map(({ id }) => {
  const a = d.answers[id]
  if (!a) return errs.push(`${id}: 回答がありません`), 0
  const parts = [a.title, a.empathy, a.background, ...a.points.flat(), a.today, a.note, a.lead]
  if (a.points.length !== 3 || parts.some((p) => !p?.trim())) errs.push(`${id}: 項目が足りません`)
  for (const k of ['title', 'empathy', 'background', 'today', 'note', 'lead']) {
    if (seen.has(a[k])) errs.push(`${id}: ${k} が ${seen.get(a[k])} と同じ文章です`)
    seen.set(a[k], id)
  }
  const n = parts.join('').replace(/\s/g, '').length
  if (n < 300 || n > 520) errs.push(`${id}: ${n}文字`)
  return n
})
for (const id of Object.keys(d.answers)) if (!need.some((q) => q.id === id)) errs.push(`${id}: 対応する悩みがありません`)
console.log(`回答 ${lens.length}件 / ${Math.min(...lens)}〜${Math.max(...lens)}文字（受診の案内を除く） / 監修済み ${need.filter((q) => d.isApproved(q.id)).length}件`)
if (errs.length) { console.error(errs.join('\n')); process.exit(1) }
console.log('問題は見つかりませんでした')
