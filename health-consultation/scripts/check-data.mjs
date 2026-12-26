// 選択肢の抜け・重複を確認します： npm run check
import { categories } from '../src/data/index.js'
const errs = []
if (categories.length !== 8) errs.push('悩みが8項目ではありません')
for (const c of categories) {
  if (c.options.length !== 6 || new Set(c.options).size !== 6) errs.push(`${c.id}: 選択肢が6つそろっていません`)
  if (c.id.includes('-')) errs.push(`${c.id}: id に - は使えません`)
}
if (errs.length) { console.error(errs.join('\n')); process.exit(1) }
console.log(`悩み${categories.length}項目・細かい選択肢${categories.reduce((n, c) => n + c.options.length, 0)}件：問題なし`)
