// 質問データ。
// 配点・選択肢の区分（S/W/N/X）は開発指示書どおり。
// 質問文・選択肢の文章は、設計書（Word）と既存 questions.ts が未受領のため【仮原稿】。
// 受領後はこのファイルの文章だけを差し替える（判定ロジックの変更は不要）。
import type { BaseId, Equipment, Experience, Family, FamilyAnswer, FnAnswer, FnItem, Goal, Minutes, SafetyGroup, SubAnswer, SubId } from '../engine/types.ts';

export interface Option<V> { value: V; label: string; note?: string; /** src/ui/art.ts の絵の名前。画像パスに替えてもよい */ art?: string }
export interface Question<V, Id extends string = string> { id: Id; title: string; hint?: string; options: readonly Option<V>[] }

const X = { value: 'X', label: 'わからない・どれとも言えない' } as const;

export const BASE_QUESTIONS: readonly (Question<FamilyAnswer, BaseId> & { weight: number })[] = [
  { id: 'q1', weight: 2, title: '横から見た上半身は、どんな印象ですか？', hint: '鏡の前で横を向いて、胸まわりを見てみましょう。', options: [
    { value: 'S', label: '厚みがあり、立体的', art: 'side:S' },
    { value: 'W', label: '薄めで、すっきり', art: 'side:W' },
    { value: 'N', label: '厚みより、骨組みが目に入る', art: 'side:N' }, X] },
  { id: 'q2', weight: 2, title: '鎖骨の見え方は、どれに近いですか？', hint: '力を抜いて、正面から見てみましょう。', options: [
    { value: 'S', label: 'あまり目立たない', art: 'collar:S' },
    { value: 'W', label: '細く、ほんのり見える', art: 'collar:W' },
    { value: 'N', label: '太めで、はっきり見える', art: 'collar:N' }, X] },
  { id: 'q3', weight: 2, title: '手首や関節は、どんな形ですか？', hint: '手首をそっと触ってみましょう。', options: [
    { value: 'S', label: '丸みがあり、なめらか', art: 'wrist:S' },
    { value: 'W', label: '細く、平たい', art: 'wrist:W' },
    { value: 'N', label: '骨や関節が、しっかり見える', art: 'wrist:N' }, X] },
  { id: 'q4', weight: 1, title: 'ウエストの位置は、どのあたりですか？', hint: '体を横に軽く曲げたとき、くびれる場所が目安です。', options: [
    { value: 'S', label: '高めの位置', art: 'waist:S' },
    { value: 'W', label: '低めの位置', art: 'waist:W' },
    { value: 'N', label: 'くびれの位置がわかりにくい', art: 'waist:N' }, X] },
  { id: 'q5', weight: 1, title: '肩のラインは、どれに近いですか？', hint: '肩の力を抜いて、正面から見てみましょう。', options: [
    { value: 'S', label: '丸みがあり、なだらか', art: 'shoulder:S' },
    { value: 'W', label: '華奢で、下がりぎみ', art: 'shoulder:W' },
    { value: 'N', label: '直線的で、骨組みを感じる', art: 'shoulder:N' }, X] },
  { id: 'q6', weight: 1, title: '全身のシルエットは、どれに近いですか？', hint: '少し離れて、鏡で全身を見てみましょう。', options: [
    { value: 'S', label: '上半身に立体感がある', art: 'body:S' },
    { value: 'W', label: '腰から下にやわらかな曲線がある', art: 'body:W' },
    { value: 'N', label: '縦に長く、直線的', art: 'body:N' }, X] },
];

export const SUB_QUESTIONS: Record<Family, readonly Question<SubAnswer, SubId>[]> = {
  S: [
    { id: 's1', title: '体の表面は、どんな印象ですか？', options: [
      { value: 1, label: 'ほどよく張りがある', art: 'type:S1' }, { value: 2, label: '丸く、やわらかい', art: 'type:S2' }, { value: 3, label: '引き締まっている', art: 'type:S3' }, X] },
    { id: 's2', title: '二の腕から肩は、どれに近いですか？', options: [
      { value: 1, label: 'なめらかで、まっすぐ' }, { value: 2, label: 'ふんわりと丸い' }, { value: 3, label: '筋肉の形が出やすい' }, X] },
    { id: 's3', title: '全身の雰囲気は、どれがしっくりきますか？', options: [
      { value: 1, label: '均整のとれた、端正な印象' }, { value: 2, label: 'やさしく、包みこむ印象' }, { value: 3, label: '力強く、軽快な印象' }, X] },
  ],
  W: [
    { id: 's1', title: '腰からヒップは、どんな印象ですか？', options: [
      { value: 1, label: '丸みのある曲線が目に入る', art: 'type:W1' }, { value: 2, label: '全体に細く、すっきり', art: 'type:W2' }, { value: 3, label: 'ゆるやかで、縦に流れる', art: 'type:W3' }, X] },
    { id: 's2', title: '腕や脚は、どれに近いですか？', options: [
      { value: 1, label: 'やわらかな丸みがある' }, { value: 2, label: '細く、華奢' }, { value: 3, label: 'すらりと長く見える' }, X] },
    { id: 's3', title: '全身の雰囲気は、どれがしっくりきますか？', options: [
      { value: 1, label: 'やわらかく、華やかな印象' }, { value: 2, label: '軽やかで、繊細な印象' }, { value: 3, label: 'しなやかで、落ち着いた印象' }, X] },
  ],
  N: [
    { id: 's1', title: '体の骨組みは、どんな印象ですか？', options: [
      { value: 1, label: '縦に長く、直線的', art: 'type:N1' }, { value: 2, label: '骨組みの上に、やわらかさがある', art: 'type:N2' }, { value: 3, label: '骨組みも筋肉もしっかり', art: 'type:N3' }, X] },
    { id: 's2', title: '腕や脚は、どれに近いですか？', options: [
      { value: 1, label: '長く、すっきり' }, { value: 2, label: '関節は見えるが、全体はやわらか' }, { value: 3, label: '筋や筋肉の形が出やすい' }, X] },
    { id: 's3', title: '全身の雰囲気は、どれがしっくりきますか？', options: [
      { value: 1, label: '洗練された、都会的な印象' }, { value: 2, label: '自然体で、おだやかな印象' }, { value: 3, label: 'いきいきと、頼もしい印象' }, X] },
  ],
};

const FREQ: readonly Option<FnAnswer>[] = [
  { value: 0, label: 'ほとんどない' }, { value: 1, label: 'ときどき' }, { value: 2, label: 'よくある' }, { value: 'X', label: 'わからない' },
];
export const FN_QUESTIONS: readonly Question<FnAnswer, FnItem>[] = [
  { id: 'A', title: '腰まわりに、負担を感じることはありますか？', hint: '長く座ったあとや、家事のあとを思い出してみましょう。痛みがある方は、前に戻って「痛みがある」を選んでください。', options: FREQ },
  { id: 'B', title: '背中や肩に、負担を感じることはありますか？', hint: 'スマートフォンやデスクワークのあとの、張りや重さなど。', options: FREQ },
  { id: 'C', title: '立っているとき、体重が片側に寄ることはありますか？', hint: '片脚に体重をかける、つま先やかかとに寄るなど。', options: FREQ },
  { id: 'D', title: '体が動かしにくいと感じることはありますか？', hint: 'しゃがむ、振り向く、腕を上げるなどの動作で。', options: FREQ },
  { id: 'E', title: 'ふらつきや、不安定さを感じることはありますか？', hint: '片脚で靴下をはく、階段を下りるなどの場面で。急なふらつきがある方は、前に戻って体調の質問を選び直してください。', options: FREQ },
];

export const GOALS: Question<Goal> = { id: 'goal', title: '運動で、いちばん大切にしたいことは？', options: [
  { value: 'health', label: '健康・体力向上' }, { value: 'posture', label: '姿勢・動きやすさ' }, { value: 'hipLeg', label: 'ヒップ・脚' },
  { value: 'backShoulder', label: '背中・肩' }, { value: 'body', label: '全身の筋力・ボディメイク' }, { value: 'walk', label: '歩行・持久力' }] };
export const EXPERIENCES: Question<Experience> = { id: 'experience', title: '運動の経験を教えてください', options: [
  { value: 'beginner', label: '初級', note: 'これから始める・久しぶり' }, { value: 'occasional', label: 'ときどき運動している', note: '月に数回くらい' }, { value: 'regular', label: '継続的に運動している', note: '週1回以上を3か月ほど' }] };
export const TIMES: Question<Minutes> = { id: 'minutes', title: '1回に使える時間は？', options: [
  { value: 5, label: '5分', note: 'すきま時間に' }, { value: 15, label: '15分', note: '無理なく続ける' }, { value: 30, label: '30分', note: 'じっくり取り組む' }] };
export const EQUIPMENTS: Question<Equipment> = { id: 'equipment', title: 'どんな環境で運動しますか？', options: [
  { value: 'home', label: '自宅', note: '自重・椅子・壁' }, { value: 'band', label: '自宅とトレーニングバンド' }, { value: 'gym', label: 'ジム・ダンベル' }] };

export interface SafetyQuestion { id: SafetyGroup; title: string; hint: string; items: readonly { id: string; label: string }[] }
export const SAFETY_QUESTIONS: readonly SafetyQuestion[] = [
  { id: 'urgent', title: 'いま、次のような症状はありますか？', hint: '当てはまるものを、すべて選んでください。', items: [
    { id: 'chest', label: '胸の痛み、締めつけられる感じ' },
    { id: 'breath', label: '強い息苦しさ' },
    { id: 'faint', label: '気を失った、意識が遠のく' },
    { id: 'neuro', label: '急な手足のまひ、ろれつが回らない' },
    { id: 'headache', label: '突然の激しい頭痛' }] },
  { id: 'refer', title: '次に当てはまるものはありますか？', hint: '安全のための確認です。当てはまるものを、すべて選んでください。', items: [
    { id: 'pain', label: '体のどこかに痛みがある' },
    { id: 'numb', label: 'しびれ、力の入りにくさがある' },
    { id: 'injury', label: 'けがや手術のあと、回復の途中' },
    { id: 'disease', label: '持病がある、治療中' },
    { id: 'medicine', label: '服薬中の薬がある' },
    { id: 'pregnancy', label: '妊娠中、または産後' },
    { id: 'restricted', label: '医師から運動を制限されている' }] },
  { id: 'defer', title: '今日の体調はいかがですか？', hint: '当てはまるものを、すべて選んでください。', items: [
    { id: 'fever', label: '熱がある、熱っぽい' },
    { id: 'sick', label: '急に体調が悪くなった' },
    { id: 'dizzy', label: 'めまい、吐き気、強いだるさがある' }] },
];
