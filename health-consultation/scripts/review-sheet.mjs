// 監修用に、全回答を1つの文書へ書き出します： npm run review-sheet
import { writeFileSync } from 'node:fs'
import * as d from '../src/data/index.js'
const one = (s) => s.replace(/\n/g, '')
let out = '# 回答の監修シート\n\nこの文書は `npm run review-sheet` で自動作成されます。修正は `src/data/answers.js`、監修の記録は `src/data/reviews.js` に入れてください。\n'
const add = (q) => {
  const a = d.answers[q.id]
  out += `\n### ${q.text}（${q.id}）\n\n- [${d.isApproved(q.id) ? 'x' : ' '}] 監修済み\n\n**見出し** ${one(a.title)}\n\n**共感** ${a.empathy}\n\n**背景** ${a.background}\n\n**確認したいこと**\n\n${a.points.map(([t, p], i) => `${i + 1}. ${t}：${p}`).join('\n')}\n\n**今日からできること** ${a.today}\n\n**トレーナーからの一言** ${a.note}\n\n**相談への案内** ${a.lead}\n\n**受診の案内${a.medical?.urgent ? '（緊急の連絡先も表示）' : ''}** ${a.medical?.text ?? 'なし'}\n`
}
const head = (t, id) => { out += `\n## ${t}\n\n照合する資料の候補：${d.reviewSources[id].join('、')}\n` }
for (const c of d.categories) { head(c.title, c.id); d.questions.filter((q) => q.categoryId === c.id).forEach(add) }
head('よくある健康のギモン', 'faq'); d.faq.forEach(add)
writeFileSync(new URL('../回答監修シート.md', import.meta.url), out)
