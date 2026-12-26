// 悩みの選択肢。1回目に8項目、2回目に options から選びます。
// icon は components/icons.js の名前と対応します。note は、選択肢の下に出す受診の案内です。
const UNSURE = 'まだ迷っている'

export const categories = [
  { id: 'diet', icon: 'Ruler', title: 'ダイエット', ask: 'どんなふうに変わりたいですか？', options: ['大幅に減量したい', '短期間で変わりたい', '長期でじっくり', 'ゆるく無理なく', 'シルエットを変えたい', UNSURE] },
  { id: 'posture', icon: 'PersonStanding', title: '姿勢改善', ask: 'どこが気になりますか？', options: ['猫背・巻き肩', '反り腰', '首が前に出る', '身体が硬い', '立ち姿をきれいに', UNSURE] },
  { id: 'pain', icon: 'HeartHandshake', title: '慢性痛', ask: 'どこがつらいですか？', options: ['首・肩', '腰', '膝', '股関節', 'いくつもある', UNSURE],
    note: '強い痛み、しびれ、腫れ、発熱があるときや、けがのあとの痛みは、先に医療機関を受診してください。' },
  { id: 'food', icon: 'Soup', title: '食事・栄養', photo: 'cafe', ask: 'どんなことで困っていますか？', options: ['何を食べればいい？', '間食がやめられない', '外食が多い', 'たんぱく質が不足', '時間が不規則', UNSURE] },
  { id: 'sleep', icon: 'MoonStar', title: '疲れ・睡眠', ask: 'どれに近いですか？', options: ['朝から疲れている', '寝つきが悪い', '日中に眠い', 'ストレスが多い', '疲れやすくなった', UNSURE],
    note: 'つらい状態が2週間以上続くときは、医療機関にもご相談ください。' },
  { id: 'checkup', icon: 'ClipboardList', title: '健康診断', ask: '気になる数値はどれですか？', options: ['血糖値', '血圧', 'コレステロール', '内臓脂肪・腹囲', '肝機能', UNSURE],
    note: '「要受診」「要精密検査」の判定がある方は、先に医療機関を受診してください。' },
  { id: 'women', icon: 'Flower2', title: '女性の悩み', ask: 'どんなことが気になりますか？', options: ['産後の体型', '更年期の変化', 'むくみ', 'ヒップアップ', '生理前の不調', UNSURE] },
  { id: 'strength', icon: 'Dumbbell', title: '体力づくり', ask: '目標に近いのはどれですか？', options: ['運動が初めて', '筋力をつけたい', '運動不足の解消', 'ずっと元気に歩く', 'スポーツのため', UNSURE] },
]

export const categoryById = (id) => categories.find((c) => c.id === id)

// 選んだ悩みは 'diet'（1回目だけ）または 'diet-0'（2回目まで。数字は options の順番）で表します
// own は、選択肢にない悩みとして自由に書いていただいた文章です
export function describeConcern(id, own = '') {
  const [cid, n] = id.split('-')
  const c = categoryById(cid), note = own.trim()
  if (!c) return note ? { category: 'そのほかのお悩み', text: note } : null
  return { category: c.title, text: [c.options[n], note].filter(Boolean).join('\n') || '詳しくは当日お話しします' }
}
