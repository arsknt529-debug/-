// トレーナーは配列に足すだけで何人でも追加できます。並び順がそのまま画面の順番になります。
// 実在する方の、本人が確認した情報だけを載せてください。空の項目は表示されません。
// 出典：https://xcountfit.com/trainer/ （message は、ご本人のあいさつ文からの引用）
export const trainers = [
  {
    id: 'shimizu-daichi',
    name: '清水 大智',
    kana: 'Shimizu Daichi',
    role: '伏見店トレーナー',
    storeIds: ['fushimi', 'kumeda'], // 在籍店舗（stores.js の id）
    qualifications: [],
    specialties: [],
    career: 'サッカー12年、フットサル4年、水泳6年',
    photo: 'shimizu.jpg', // src/assets/ に置いた写真のファイル名（またはURL）
    message: ['いくつになっても楽しみを持ち、自分らしく毎日を過ごせる人を、一人でも多く増やしたい。'],
  },
  {
    id: 'ohtani-masao',
    name: '大谷 誠夫',
    kana: 'Ohtani Masao',
    role: '玉川店トレーナー',
    storeIds: ['tamagawa', 'kumeda', 'fushimi'],
    qualifications: ['スポーツフードスペシャリスト'],
    specialties: ['食事指導'],
    career: 'サッカー15年、ロボットダンス4年',
    photo: 'ohtani.jpg',
    message: ['痛みで動けない、動きづらい人を1人でも無くしたいと思い、パーソナルトレーナーになることを決断しました。'],
  },
  {
    id: 'akaishi',
    name: '赤石 綾',
    kana: '', // 読み方を確認したら入れてください
    role: 'トレーナー',
    storeIds: ['kumeda', 'fushimi', 'tamagawa', 'yoneyama'],
    qualifications: [],
    specialties: ['はじめての運動', '姿勢改善', '体力づくり'],
    career: '',
    photo: 'akaishi.jpg',
    message: [],
    // 推測で書いた仮の紹介文。本人に確認したら内容を直し、draft を消してください（画面の「仮の内容」の表示も消えます）
    about: '明るい笑顔で、運動が久しぶりの方にも、ひとりひとりのペースに合わせて寄り添います。',
    draft: true,
  },
  {
    id: 'yamada-kenta',
    name: '山田 健太',
    kana: 'Kenta Yamada',
    role: '株式会社8count 代表取締役',
    storeIds: [],
    qualifications: ['NSCA-CPT'],
    specialties: ['生活習慣改善', '身体機能', 'ダイエット'],
    career: '陸上競技10年、ブレイクダンス4年',
    photo: 'yamada.jpg',
    paused: true, // 新規受付を休止中。再開するときは、この行を消してください
    message: ['何から始めたらいいかわからない。そんな方にこそ、気軽にお越しいただきたいと考えています。まずはお話を聞かせてください。'],
  },
]

// 「担当者におまかせ」
export const ANY_TRAINER = 'any'
export const trainerById = (id) => trainers.find((t) => t.id === id && !t.paused)
export const trainerName = (id) => trainerById(id)?.name ?? '担当者におまかせ'
