// トレーナーは配列に足すだけで何人でも追加できます。
// 実在する方の、本人が確認した情報だけを載せてください。
export const trainers = [
  {
    id: 'yamada-kenta',
    name: '山田 健太',
    role: '株式会社エイトカウント 代表取締役',
    qualifications: ['NSCA-CPT'],
    specialties: ['生活習慣改善', '身体機能', 'ダイエット'],
    photo: '', // src/assets/ に置いた写真のファイル名（またはURL）
    message: [
      '健康のために何か始めたいけれど、\n何から始めたらいいかわからない。',
      'そんな方にこそ、\n気軽にお越しいただきたいと考えています。',
      'まずはお話を聞かせてください。',
    ],
  },
]

// 「担当者におまかせ」
export const ANY_TRAINER = 'any'
export const trainerName = (id) =>
  id === ANY_TRAINER ? '担当者におまかせ' : trainers.find((t) => t.id === id)?.name ?? ''
