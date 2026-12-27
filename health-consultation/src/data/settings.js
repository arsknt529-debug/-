// ─────────────────────────────────────────────
// 運用時に差し替える設定は、すべてこのファイルにあります。
// APIキーなどの秘密情報は書かないでください（ブラウザから誰でも読めます）。
// ─────────────────────────────────────────────

import { storeBrand, stores } from './stores.js'

export const brandSettings = {
  company: '株式会社8count',
  brand: 'XCOUNT FITNESS',
  service: '健康の相談窓口',
  // トップの見出し（配列の1つが1行）
  hero: {
    title: ['その悩み、', '誰に相談して', 'いますか？'],
    accent: '悩み', // 見出しの中で赤くする言葉
    messageTitle: ['この街に、', '健康を相談できる', '人を。'],
    messageAccent: '人', // 大きく見せる言葉
    message: '私たちは、地域の皆さまにとって、いちばん身近な健康のパートナーを目指しています。',
  },
  // 色を変えると全画面に反映されます
  colors: {
    base: '#F8F5EF',
    ivory: '#FFFDF8',
    sand: '#E9DFD0',
    olive: '#777D55',
    deep: '#50583D',
    terra: '#A66D4F',
    ink: '#392F27',
    sub: '#6D6258',
  },
  // src/assets/ に写真を置いてファイル名を src に入れると、イラストから写真に切り替わります（URLも可）
  photos: {
    // wall は写真の壁の色。スマートフォンで、社名の背景と写真をなじませます
    hero: { src: 'hero.jpg', alt: '観葉植物とトレーニング器具のある店内で、肩に手を当てる女性と検査結果を見る男性が、トレーナーに相談している様子', wall: '#e9d8c6' },
    // トレーナー欄の背景。opacity が写真の濃さ（0.5 = 50%）
    team: { src: 'team.jpg', alt: '', opacity: 0.5 },
    // 悩みを選ぶ欄の背景。categories.js の photo で、悩みごとに変えられます
    gym: { src: 'gym.jpg', position: '50% 60%' },
    cafe: { src: 'cafe.jpg', alt: '木のカウンターの奥にキッチンが見える、夕日の差し込むカフェスペース', position: '50% 56%' },
  },
}

export const contactSettings = {
  email: 'info@xcountfit.com', // 無料相談の申し込みが届くメールアドレス
  phone: '080-6762-7829',
  // 公式LINEのID（例：'@xxxxxxx'）。入れると、無料相談の申し込みが公式LINEのトークに届くようになります。
  // お客様の画面で文章入りのトークが開き、送信はご本人が押します。空のあいだは、上のメールアドレスで受け付けます。
  lineOfficialId: '',
  liffId: '', // LINE LIFF 連携用（将来）
  emergency: {
    ambulance: '119',
    consult: '#7119',
    consultLabel: '救急安心電話相談窓口（静岡県・24時間）',
    mental: '0570-064-556',
    mentalLabel: 'こころの健康相談統一ダイヤル',
  },
}

export const bookingSettings = {
  // 相談のしかた。1つ目が左側（目立つほう）に出ます
  meets: [
    { id: 'online', label: 'オンライン', place: 'オンライン（Google Meet）', where: 'おうちから', word: 'オンライン', rest: 'で話す', lead: '移動なし。顔を見ながら、気軽に。', note: 'Google Meet（ビデオ通話）でお話しします。参加用のリンクは、お申し込みのあとメールでお送りします。' },
    { id: 'store', label: '店舗で会う', place: '店舗で会って相談', where: 'お近くの店舗で', word: '会って', rest: '話す', lead: `${stores.length}店舗から選べます。` },
  ],
  // 'line'：公式LINEで申し込む（上の lineOfficialId が空ならメール）／ 'demo'：送信しない ／ 'url'：外部予約ページへ移動 ／ 'api'：apiEndpoint へ送信
  mode: 'line',
  // 申し込みのあと、お客様に伝えるメッセージ（公式LINEの応答メッセージにも同じ文を設定してください）
  replyMessage: 'お申し込みありがとうございます。\n担当から返信いたしますので、お待ちください。',
  externalUrl: '',
  apiEndpoint: '', // 自社サーバーの受付URL。Googleカレンダー等の認証は必ずサーバー側で行う
  durationMinutes: 15,
  price: '0円',
  firstDayOffset: 1, // 何日後から予約できるか
  lastDayOffset: 45, // 何日後まで予約できるか
  closedWeekdays: [], // 定休日（0=日 … 6=土）。不定休のため空
  closedDates: [], // 臨時のお休み（'2027-01-01' の形式で入れると選べなくなる）
  dateNote: '毎日受け付けています。店舗がお休みの日は、担当から別の日時をご案内します。',
  dateNoteOnline: '毎日受け付けています。ご希望に沿えない日は、担当から別の日時をご案内します。',
  // 相談を始められる時間（7:00〜23:00・1時間ごと）
  slots: [
    { label: '朝', times: ['7:00', '8:00', '9:00'] },
    { label: '午前', times: ['10:00', '11:00'] },
    { label: '午後', times: ['12:00', '13:00', '14:00', '15:00', '16:00'] },
    { label: '夕方から', times: ['17:00', '18:00', '19:00'] },
    { label: '夜', times: ['20:00', '21:00', '22:00', '23:00'] },
  ],
  contactMethods: [
    { id: 'line', label: '公式LINE', note: 'トークでご連絡します' },
    { id: 'phone', label: '電話', field: 'お電話番号', type: 'tel', autoComplete: 'tel', placeholder: '例：090 0000 0000' },
    { id: 'email', label: 'メール', field: 'メールアドレス', type: 'email', autoComplete: 'email', placeholder: '例：name@example.com' },
  ],
  privacyUrl: '', // 正式なプライバシーポリシーのURL
  privacySummary: [
    'お預かりする情報は、お名前・ご連絡先・ご相談内容です。',
    'ご予約の連絡と、当日のカウンセリングの準備のために使います。',
    '年齢・性別・体重・病歴の入力は必要ありません。',
  ],
  canDo: [
    '今抱えているお悩みの整理',
    '食事や運動習慣の振り返り',
    '自分に合った健康づくりの方向性',
    '明日から始められる具体的なご提案',
  ],
  overview: [
    ['相談料金', '0円'],
    ['所要時間', '約15分'],
    ['対象', '地域の皆さま・非会員の方も歓迎'],
    ['場所', `オンライン、または${storeBrand}の${stores.length}店舗`],
    ['服装', '普段着でOK'],
    ['持ち物', '特になし'],
    ['入会', '不要'],
  ],
}

// 計測イベントの外部送信先。sink に関数を入れるまで、どこにも送信しません。
// 健康情報を守るため、外部へ渡るのは「イベント名と日時」だけです（services/analytics.js）。
export const analyticsSettings = { sink: null }
