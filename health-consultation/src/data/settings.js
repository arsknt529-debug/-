// ─────────────────────────────────────────────
// 運用時に差し替える設定は、すべてこのファイルにあります。
// APIキーなどの秘密情報は書かないでください（ブラウザから誰でも読めます）。
// ─────────────────────────────────────────────

export const brandSettings = {
  company: '株式会社8count',
  brand: 'XCOUNT FITNESS',
  brandSub: 'HEALTH CONSULTATION',
  service: '健康の相談窓口',
  store: '沼津米山町店',
  address: '静岡県沼津市米山町', // カウンセリングを行う店舗の所在地（本社は companyInfo）
  // トップの見出し（配列の1つが1行）
  hero: {
    title: ['その悩み、', '誰に相談して', 'いますか？'],
    topics: '食事・運動・身体の不調・健康診断',
    messageTitle: 'この街に、健康を相談できる人を。',
    message: '私たちは、地域の皆さまにとって、いちばん身近な健康のパートナーを目指しています。',
  },
  // ページの最後に載せる本社情報
  companyInfo: [
    ['会社名', '株式会社8count'],
    ['代表者', '代表取締役 山田 健太'],
    ['所在地', '静岡県駿東郡清水町久米田59-1\nヨーロピアンいづみ101'],
    ['事業内容', 'パーソナルジム、ウェルネスカフェ、エステ'],
    ['店舗', 'Xcount Fitness\n清水町久米田\n清水町伏見\n清水町玉川\n沼津米山'],
  ],
  philosophy:
    '健康でいることが、自分自身を愛することにつながり、その愛が大切な人へと広がる社会をつくる。',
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
    hero: { src: 'hero.jpg', alt: '明るいカフェの席で、肩に手を当てる女性と検査結果を見る男性が、トレーナーに相談している様子', wall: '#f3dbbb' },
    // トレーナー欄の背景。opacity が写真の濃さ（0.5 = 50%）
    team: { src: 'team.jpg', alt: '', opacity: 0.5 },
    cafe: { src: '', alt: '併設カフェの木のテーブルとコーヒー' },
  },
}

export const contactSettings = {
  // 'demo'：送信しない ／ 'line'：公式LINEのトーク画面を文章入りで開く（送信は本人が押す）
  mode: 'demo',
  lineOfficialId: '', // 例：'@xxxxxxx'
  liffId: '', // LINE LIFF 連携用（将来）
  maxLength: 500,
  emergency: {
    ambulance: '119',
    consult: '#7119',
    consultLabel: '救急安心電話相談窓口（静岡県・24時間）',
    mental: '0570-064-556',
    mentalLabel: 'こころの健康相談統一ダイヤル',
  },
}

export const bookingSettings = {
  // 'demo'：予約しない ／ 'url'：外部予約ページへ移動 ／ 'api'：apiEndpoint へ送信
  mode: 'demo',
  externalUrl: '',
  apiEndpoint: '', // 自社サーバーの受付URL。Googleカレンダー等の認証は必ずサーバー側で行う
  durationMinutes: 15,
  price: '0円',
  firstDayOffset: 1, // 何日後から予約できるか
  lastDayOffset: 45, // 何日後まで予約できるか
  closedWeekdays: [], // 定休日（0=日 … 6=土）
  closedDates: [], // 臨時休業（'2027-01-01' の形式）
  // デモ用の時間。実際の営業時間ではありません
  slots: [
    { label: '午前', times: ['10:00', '10:30', '11:00', '11:30'] },
    { label: '午後', times: ['13:00', '14:00', '15:00', '16:00'] },
    { label: '夕方から', times: ['17:00', '18:00', '19:00'] },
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
    ['場所', 'XCOUNT FITNESS 沼津米山町店'],
    ['服装', '普段着でOK'],
    ['持ち物', '特になし'],
    ['入会', '不要'],
  ],
}

// 計測イベントの外部送信先。sink に関数を入れるまで、どこにも送信しません。
// 健康情報を守るため、外部へ渡るのは「イベント名と日時」だけです（services/analytics.js）。
export const analyticsSettings = { sink: null }
