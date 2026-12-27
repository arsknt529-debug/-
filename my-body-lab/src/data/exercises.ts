// トレーニングライブラリ（15種目）。
// 種目名は指示書どおり。フォーム・回数・注意事項は設計書未受領のため【監修前の仮原稿】。
import type { Equipment, Experience, FnItem, Goal } from '../engine/types.ts';

export type Phase = 'prepare' | 'balance' | 'strength' | 'cardio';
export type ExerciseId =
  | 'breathing9090' | 'deadBug' | 'thoracicRotation' | 'rowing' | 'footPressureShift' | 'chairSquat' | 'ankleHipMobility' | 'wallSlide'
  | 'supportedMarch' | 'hipLift' | 'wallPushUp' | 'supportedSplitSquat' | 'sideRaise' | 'walking' | 'hipHinge';

export interface Exercise {
  id: ExerciseId;
  name: string;
  purpose: string;
  phase: Phase;
  form: readonly string[];
  breathing: string;
  /** 回数。byExperience は 初級 / ときどき / 継続 の順。seconds は1単位の目安秒 */
  dose: { unit: '回' | '呼吸' | '分'; perSide: boolean; byExperience: readonly [number, number, number]; seconds: number };
  /** セット数の上限 */
  maxSets: number;
  alternative: ExerciseId;
  /** 1=基本 2=標準 3=応用。経験（初級=1 / ときどき=2 / 継続=3）以下の種目だけを使う */
  difficulty: 1 | 2 | 3;
  /** 環境ごとの使用器具。書かれていない環境では使わない */
  setup: Partial<Record<Equipment, string>>;
  caution: string;
  videoUrl: string | null;
}

const list: readonly Exercise[] = [
  { id: 'breathing9090', name: '90/90ブリージング', purpose: '呼吸・お腹まわりの準備', phase: 'prepare',
    form: ['仰向けになり、ふくらはぎを椅子にのせて、股関節と膝を約90度に曲げる', '腰と床のすき間を、無理なくやさしく近づける', '肩と首の力を抜く'],
    breathing: '鼻から吸って肋骨を広げ、口から細く長く吐く。息は止めない。',
    dose: { unit: '呼吸', perSide: false, byExperience: [5, 6, 8], seconds: 8 }, maxSets: 2, alternative: 'thoracicRotation', difficulty: 1,
    setup: { home: '床・椅子', band: '床・椅子', gym: 'マット・ベンチ' }, caution: 'くらくらしたら、ふつうの呼吸に戻して休みましょう。', videoUrl: null },
  { id: 'deadBug', name: 'デッドバグ', purpose: '体幹の安定', phase: 'strength',
    form: ['仰向けで両腕を天井へ、股関節と膝を約90度に曲げる', '対角の腕と脚を、腰が反らない範囲で遠くへ伸ばす', 'ゆっくり戻し、左右を入れ替える'],
    breathing: '伸ばしながら吐き、戻しながら吸う。',
    dose: { unit: '回', perSide: true, byExperience: [4, 6, 8], seconds: 4 }, maxSets: 3, alternative: 'breathing9090', difficulty: 2,
    setup: { home: '床', band: '床', gym: 'マット' }, caution: '腰が浮くときは、脚だけの小さな動きにしましょう。', videoUrl: null },
  { id: 'thoracicRotation', name: '胸郭回旋', purpose: '胸・背中の動きやすさ', phase: 'prepare',
    form: ['椅子に浅く座り、両腕を胸の前で組む', '骨盤は正面のまま、胸をゆっくり横へ向ける', '正面に戻り、反対側も行う'],
    breathing: '向きながら吐き、戻りながら吸う。',
    dose: { unit: '回', perSide: true, byExperience: [5, 6, 8], seconds: 3 }, maxSets: 2, alternative: 'wallSlide', difficulty: 1,
    setup: { home: '椅子', band: '椅子', gym: 'ベンチ' }, caution: '反動をつけず、心地よい範囲で止めましょう。', videoUrl: null },
  { id: 'rowing', name: 'ローイング', purpose: '背中', phase: 'strength',
    form: ['胸をひらいて、背すじを長く保つ', 'ひじを体のそばに通して、後ろへ引く', '肩をすくめず、ゆっくり戻す'],
    breathing: '引きながら吐き、戻しながら吸う。',
    dose: { unit: '回', perSide: false, byExperience: [8, 10, 12], seconds: 4 }, maxSets: 3, alternative: 'wallSlide', difficulty: 1,
    setup: { band: 'バンド（座って足裏にかける）', gym: 'ローイングマシンまたはケーブル' }, caution: 'バンドは使う前に傷を確かめ、外れないように固定しましょう。', videoUrl: null },
  { id: 'footPressureShift', name: '足裏荷重移動', purpose: '重心・足もとの安定', phase: 'balance',
    form: ['壁か椅子に手を添え、足を腰幅にひらく', '親指・小指・かかとの3点で床を感じる', '足裏をつけたまま、左右へゆっくり体重を移す'],
    breathing: '自然な呼吸を続ける。',
    dose: { unit: '回', perSide: true, byExperience: [5, 6, 8], seconds: 4 }, maxSets: 2, alternative: 'thoracicRotation', difficulty: 1,
    setup: { home: '壁・動かない椅子', band: '壁・動かない椅子', gym: '壁・固定された手すり' }, caution: 'すべりにくい床で、支えから手を離さずに行いましょう。', videoUrl: null },
  { id: 'chairSquat', name: '椅子スクワット', purpose: '脚・ヒップ', phase: 'strength',
    form: ['椅子の前に立ち、足を腰幅にひらく', 'お尻を後ろへ引き、椅子に軽く触れるまで下がる', '膝とつま先を同じ方向に向けて立ち上がる'],
    breathing: '下がりながら吸い、立ちながら吐く。',
    dose: { unit: '回', perSide: false, byExperience: [8, 10, 12], seconds: 4 }, maxSets: 3, alternative: 'hipLift', difficulty: 1,
    setup: { home: '椅子（壁につけて固定）', band: '椅子・バンド（膝上に軽く）', gym: 'ベンチ・ダンベル' }, caution: '椅子は壁につけ、動かないことを確かめましょう。', videoUrl: null },
  { id: 'ankleHipMobility', name: '足首・股関節動作', purpose: '足首・股関節の動きやすさ', phase: 'prepare',
    form: ['壁に両手を添え、足を前後にひらく', '前足のかかとをつけたまま、膝をつま先の方向へ出す', '股関節から動くことを感じながら、ゆっくり戻す'],
    breathing: '前へ動きながら吐き、戻りながら吸う。',
    dose: { unit: '回', perSide: true, byExperience: [5, 6, 8], seconds: 3 }, maxSets: 2, alternative: 'supportedMarch', difficulty: 1,
    setup: { home: '壁', band: '壁', gym: '壁' }, caution: 'かかとが浮かない範囲で行いましょう。', videoUrl: null },
  { id: 'wallSlide', name: '壁スライド', purpose: '肩甲骨・肩の動きやすさ', phase: 'prepare',
    form: ['壁に向かって立ち、両腕の小指側を壁に当てる', '肩をすくめず、腕を上へすべらせる', '心地よい高さで止め、ゆっくり下ろす'],
    breathing: '上げながら吐き、下ろしながら吸う。',
    dose: { unit: '回', perSide: false, byExperience: [6, 8, 10], seconds: 4 }, maxSets: 2, alternative: 'thoracicRotation', difficulty: 1,
    setup: { home: '壁', band: '壁', gym: '壁' }, caution: '肩に違和感があれば、高さを下げるか中止しましょう。', videoUrl: null },
  { id: 'supportedMarch', name: '支持あり足踏み', purpose: 'バランス・歩く力', phase: 'balance',
    form: ['壁か椅子に手を添えて、まっすぐ立つ', '片膝を、骨盤が傾かない高さまで上げる', '足裏全体で静かに下ろし、反対側も行う'],
    breathing: 'リズムに合わせて、自然に呼吸する。',
    dose: { unit: '回', perSide: true, byExperience: [6, 8, 10], seconds: 3 }, maxSets: 2, alternative: 'footPressureShift', difficulty: 1,
    setup: { home: '壁・動かない椅子', band: '壁・動かない椅子', gym: '壁・固定された手すり' }, caution: 'ふらつくときは、かかとだけを上げる動きにしましょう。', videoUrl: null },
  { id: 'hipLift', name: 'ヒップリフト', purpose: 'ヒップ・もも裏', phase: 'strength',
    form: ['仰向けで膝を立て、足を腰幅にひらく', '足裏で床を押し、お尻をゆっくり持ち上げる', '腰を反らせず、肩から膝がゆるやかにつながる高さで止める'],
    breathing: '上げながら吐き、下ろしながら吸う。',
    dose: { unit: '回', perSide: false, byExperience: [8, 10, 12], seconds: 4 }, maxSets: 3, alternative: 'chairSquat', difficulty: 1,
    setup: { home: '床', band: '床・バンド（膝上に軽く）', gym: 'マット' }, caution: '高さより、お尻を使う感覚を大切にしましょう。', videoUrl: null },
  { id: 'wallPushUp', name: '壁プッシュアップ', purpose: '胸・腕', phase: 'strength',
    form: ['壁に向かい、胸の高さで手を肩幅よりやや広くつく', '頭からかかとを長く保ち、ひじを曲げて壁に近づく', '手のひらで壁を押して戻る'],
    breathing: '近づきながら吸い、押しながら吐く。',
    dose: { unit: '回', perSide: false, byExperience: [6, 8, 12], seconds: 4 }, maxSets: 3, alternative: 'wallSlide', difficulty: 1,
    setup: { home: '壁', band: '壁', gym: '壁' }, caution: 'すべりにくい床で行い、手首に違和感があれば中止しましょう。', videoUrl: null },
  { id: 'supportedSplitSquat', name: '支持ありスプリットスクワット', purpose: '脚・ヒップ、左右の安定', phase: 'strength',
    form: ['壁か椅子に手を添え、足を前後にひらく', '前足の裏全体で支え、真下へ浅く沈む', '前足で床を押して戻る'],
    breathing: '下がりながら吸い、戻りながら吐く。',
    dose: { unit: '回', perSide: true, byExperience: [5, 6, 8], seconds: 4 }, maxSets: 3, alternative: 'chairSquat', difficulty: 3,
    setup: { home: '壁・動かない椅子', band: '壁・動かない椅子', gym: '固定された手すり' }, caution: '膝に違和感があれば、椅子スクワットに替えましょう。', videoUrl: null },
  { id: 'sideRaise', name: 'サイドレイズ', purpose: '肩', phase: 'strength',
    form: ['ひじを軽くゆるめて立つ', '腕を横へ、肩より低い高さまで上げる', '肩をすくめず、ゆっくり下ろす'],
    breathing: '上げながら吐き、下ろしながら吸う。',
    dose: { unit: '回', perSide: false, byExperience: [8, 10, 12], seconds: 4 }, maxSets: 3, alternative: 'wallSlide', difficulty: 2,
    setup: { band: 'バンド（足で踏む）', gym: '軽いダンベル' }, caution: '軽い負荷から始め、反動を使わずに行いましょう。', videoUrl: null },
  { id: 'walking', name: 'ウォーキング', purpose: '体力・歩く力', phase: 'cardio',
    form: ['目線を少し遠くに置き、背すじを長く保つ', '腕を自然に振り、かかとからやさしく着地する', '最後の1分は、ゆっくり歩いて息を整える'],
    breathing: '会話ができるペースで、自然に呼吸する。',
    dose: { unit: '分', perSide: false, byExperience: [4, 5, 5] /* 15分のとき。他は PRESCRIPTION.walkingMinutes */, seconds: 60 }, maxSets: 1, alternative: 'supportedMarch', difficulty: 1,
    setup: { home: '歩きやすい靴', band: '歩きやすい靴', gym: 'トレッドミルまたは屋外' }, caution: '暑さや天候、足もとに気をつけ、水分をとりましょう。', videoUrl: null },
  { id: 'hipHinge', name: 'ヒップヒンジ', purpose: 'もも裏・ヒップ、体の使い方', phase: 'strength',
    form: ['足を腰幅にひらき、膝を軽くゆるめる', '背中を長く保ったまま、お尻を後ろへ引く', 'もも裏が心地よく伸びる位置で止め、お尻を前へ戻す'],
    breathing: '倒しながら吸い、戻しながら吐く。',
    dose: { unit: '回', perSide: false, byExperience: [6, 8, 10], seconds: 4 }, maxSets: 3, alternative: 'hipLift', difficulty: 2,
    setup: { home: '自重', band: 'バンド（足で踏む）', gym: 'ダンベル' }, caution: '背中が丸まらない深さまでにしましょう。', videoUrl: null },
];

export const EXERCISES = Object.fromEntries(list.map((e) => [e.id, e])) as Record<ExerciseId, Exercise>;
export const EXERCISE_LIST = list;

/** 身体機能の傾向ごとの優先種目 */
export const FN_PRIORITY: Record<FnItem | 'F', readonly ExerciseId[]> = {
  A: ['breathing9090', 'hipLift', 'deadBug', 'ankleHipMobility'],
  B: ['thoracicRotation', 'rowing', 'wallSlide', 'breathing9090'],
  C: ['footPressureShift', 'chairSquat', 'supportedMarch', 'ankleHipMobility'],
  D: ['ankleHipMobility', 'thoracicRotation', 'chairSquat', 'wallSlide'],
  E: ['supportedMarch', 'footPressureShift', 'chairSquat', 'ankleHipMobility'],
  F: ['chairSquat', 'wallPushUp', 'thoracicRotation', 'hipLift'],
};
/** 目的ごとの優先種目 */
export const GOAL_PRIORITY: Record<Goal, readonly ExerciseId[]> = {
  health: ['walking', 'chairSquat', 'wallPushUp', 'thoracicRotation', 'hipLift'],
  posture: ['wallSlide', 'thoracicRotation', 'rowing', 'ankleHipMobility', 'deadBug'],
  hipLeg: ['hipLift', 'hipHinge', 'supportedSplitSquat', 'chairSquat', 'supportedMarch'],
  backShoulder: ['rowing', 'sideRaise', 'wallSlide', 'wallPushUp', 'thoracicRotation'],
  body: ['supportedSplitSquat', 'wallPushUp', 'rowing', 'hipHinge', 'hipLift', 'sideRaise', 'deadBug'],
  walk: ['walking', 'supportedMarch', 'chairSquat', 'ankleHipMobility', 'supportedSplitSquat'],
};
/** 気になる項目が minScore 以上のときに使わない種目 */
export const FN_LIMITS: readonly { fn: FnItem; minScore: 1 | 2; exclude: readonly ExerciseId[] }[] = [
  { fn: 'A', minScore: 2, exclude: ['hipHinge', 'supportedSplitSquat'] },
  { fn: 'B', minScore: 2, exclude: ['sideRaise'] },
  { fn: 'E', minScore: 1, exclude: ['supportedSplitSquat'] },
  { fn: 'E', minScore: 2, exclude: ['hipHinge'] },
];

export const LEVEL: Record<Experience, 1 | 2 | 3> = { beginner: 1, occasional: 2, regular: 3 };

/** 経験・時間ごとの処方の枠（仮） */
export const PRESCRIPTION = {
  /** 筋力の種目 */
  sets: { 5: [1, 1, 1], 15: [1, 2, 2], 30: [2, 2, 3] },
  /** 準備・バランスの種目 */
  lightSets: { 5: 1, 15: 1, 30: 2 },
  maxExercises: { 5: 3, 15: 6, 30: 8 },
  /** 準備・整理に取り分ける分数 */
  reserve: { 5: 0, 15: 2, 30: 4 },
  walkingMinutes: { 5: [2, 2, 2], 15: [4, 5, 5], 30: [8, 10, 10] },
  restSeconds: { prepare: 20, balance: 30, strength: 60, cardio: 0 },
  transitionSeconds: 15,
  /** 第1週に使う時間の割合。残りは2〜3週目の増量分 */
  firstWeekFill: { 5: 0.95, 15: 0.85, 30: 0.85 },
  frequency: { beginner: 2, occasional: 3, regular: 3 },
  days: { 2: [1, 4], 3: [0, 2, 4] },
  intensity: {
    beginner: { rpe: '10段階で3〜4', text: '楽に会話ができ、あと5回以上できそうな軽さ' },
    occasional: { rpe: '10段階で4〜5', text: '会話ができ、あと4回ほどできそうな強さ' },
    regular: { rpe: '10段階で5〜6', text: '少しがんばる感覚で、あと3回ほどできそうな強さ' },
  },
} as const;

/** 4週間の進行（仮） */
export const WEEKS = [
  { week: 1, theme: '動きを覚える', text: '回数より、ていねいなフォームを大切に。', change: 'base' },
  { week: 2, theme: '少し増やす', text: '楽にできた種目の回数を、少しだけ増やします。', change: 'reps' },
  { week: 3, theme: '力を育てる', text: '時間の範囲で、筋力の種目を1セット増やします。', change: 'sets' },
  { week: 4, theme: '整えて、ふり返る', text: '第1週の量に戻し、動きやすさの変化を味わいます。', change: 'base' },
] as const;
export const PROGRESSION_RULES = [
  '予定の回数を、よいフォームのまま行えた',
  '運動中も翌日も、痛みや強い疲れがなかった',
  'その週の予定を、おおむね行えた',
];
export const PROGRESSION_ELSE = 'ひとつでも当てはまらないときは、同じ週をくり返すか、量を減らしましょう。';
