// 結果画面。表示の順番は指示書10章どおり。
import { CONTACT, NOTES, SAFETY_NOTES, SAFETY_SCREENS } from '../data/copy.ts';
import { EXERCISES, PROGRESSION_ELSE, PROGRESSION_RULES } from '../data/exercises.ts';
import { GOALS, EXPERIENCES, TIMES, EQUIPMENTS } from '../data/questions.ts';
import { BODY_TYPES, FAMILY_NAMES, FUNCTIONS } from '../data/types.ts';
import { FAMILIES } from '../engine/classify.ts';
import type { Result } from '../engine/result.ts';
import type { PlanItem, TrainingPlan } from '../engine/training.ts';
import type { Answers } from '../engine/types.ts';
import { artMarkup } from './art.ts';
import { figure, h, lines } from './dom.ts';

const DAYS = ['月', '火', '水', '木', '金', '土', '日'];
const section = (n: string, title: string, ...body: (Node | string | null | false)[]) =>
  h('section', { class: 'block', 'data-section': n }, h('h2', {}, h('small', {}, n), title), ...body);
const fine = (text: string) => h('p', { class: 'fine' }, text);

function doseText(i: PlanItem): string {
  const { dose } = EXERCISES[i.id];
  return `${dose.perSide ? '左右 各' : ''}${i.reps}${dose.unit}`;
}
const setsText = (i: PlanItem) => (EXERCISES[i.id].dose.unit === '分' ? '' : ` × ${i.sets}セット`);

function exerciseCard(i: PlanItem, index: number, equipment: NonNullable<Answers['equipment']>): HTMLElement {
  const e = EXERCISES[i.id];
  return h('li', { class: 'exercise', 'data-exercise': e.id },
    h('div', { class: 'ex-head' }, h('span', { class: 'num' }, String(index + 1)), h('div', {}, h('h3', {}, e.name), h('p', { class: 'fine' }, e.purpose))),
    h('p', { class: 'dose' }, h('b', {}, doseText(i)), setsText(i), i.sets > 1 && h('small', {}, `セットの間に${i.restSeconds}秒休む`)),
    h('details', {}, h('summary', {}, 'フォームと注意点'),
      h('ol', { class: 'form' }, ...e.form.map((t) => h('li', {}, t))),
      h('dl', {},
        h('dt', {}, '呼吸'), h('dd', {}, e.breathing),
        h('dt', {}, '使うもの'), h('dd', {}, e.setup[equipment] ?? ''),
        h('dt', {}, '注意'), h('dd', {}, e.caution),
        ...(i.alternative ? [h('dt', {}, 'やりにくいとき'), h('dd', {}, `${EXERCISES[i.alternative].name}に替えられます`)] : [])),
      e.videoUrl && h('a', { class: 'text-link', href: e.videoUrl, target: '_blank', rel: 'noopener noreferrer' }, '動画で見る')));
}

function trainingSections(plan: TrainingPlan, r: Result, a: Answers): HTMLElement[] {
  const label = <V>(q: { options: readonly { value: V; label: string }[] }, v: V) => q.options.find((o) => o.value === v)?.label ?? '';
  return [
    section('5', 'あなたにおすすめのトレーニング',
      h('p', {}, `大切にしたのは、「${r.fnText.focus}」こと。目的の「${label(GOALS, a.goal!)}」に合わせて選びました。`),
      h('dl', { class: 'facts' },
        h('dt', {}, '時間'), h('dd', {}, `約${plan.estimatedMinutes}分`), h('dt', {}, '頻度'), h('dd', {}, `週${plan.frequency}回`),
        h('dt', {}, '強さ'), h('dd', {}, plan.intensity.rpe)),
      h('p', { class: 'fine' }, `強さの目安は、${plan.intensity.text}。${r.fnText.care}`),
      h('p', { class: 'fine' }, `条件：${label(EXPERIENCES, a.experience!)}／${label(TIMES, a.minutes!)}／${label(EQUIPMENTS, a.equipment!)}`)),
    section('6', '種目と回数', h('ol', { class: 'exercises' }, ...plan.items.map((i, n) => exerciseCard(i, n, a.equipment!)))),
    section('7', '週間トレーニングプラン',
      h('ol', { class: 'week' }, ...plan.schedule.map((d, i) => h('li', { class: d }, h('b', {}, DAYS[i]!), h('span', {}, d === 'training' ? '運動' : '休む')))),
      fine('曜日は、続けやすい日に動かして大丈夫です。運動の日の間は、1日以上あけましょう。')),
    section('8', '4週間の進め方',
      h('ol', { class: 'weeks' }, ...plan.weeks.map((w) => h('li', {}, h('details', {},
        h('summary', {}, h('span', { class: 'wk' }, `第${w.week}週`), h('span', {}, h('b', {}, w.theme), h('small', {}, `約${w.estimatedMinutes}分`))),
        h('p', {}, w.text),
        h('ul', { class: 'mini' }, ...w.items.map((i) => h('li', {}, h('span', {}, EXERCISES[i.id].name), h('span', {}, doseText(i) + setsText(i))))))))),
      h('div', { class: 'note' }, h('p', {}, '次の週へ進む目安'), h('ul', {}, ...PROGRESSION_RULES.map((t) => h('li', {}, t))), fine(PROGRESSION_ELSE))),
  ];
}

function chart(r: Result): HTMLElement {
  if (!r.tendency) return h('p', {}, '有効な回答がなかったため、グラフはお休みです。');
  const t = r.tendency;
  return h('dl', { class: 'chart' }, ...FAMILIES.flatMap((f) => {
    const fill = h('span', { class: 'fill' });
    fill.style.width = `${t[f]}%`;
    return [h('dt', {}, FAMILY_NAMES[f]), h('dd', { title: `${FAMILY_NAMES[f]}：${r.type.family.scores[f]}点／有効配点${r.type.family.validPoints}点` }, h('span', { class: 'track', 'aria-hidden': 'true' }, fill), h('b', {}, `${t[f]}%`))];
  }));
}

export function resultView(r: Result, a: Answers, actions: { restart: () => void; finish: () => void }): HTMLElement {
  const { typeText: t, type } = r;
  const known = type.typeId ? BODY_TYPES[type.typeId] : null;
  const top = type.family.family;
  const typeNote = known ? null
    : type.status === 'mix' ? (top ? `${FAMILY_NAMES[top]}の傾向の中に、いくつかの特徴が重なっています。` : 'ストレート・ウェーブ・ナチュラルの特徴が、重なりあっています。')
      : (top ? `${FAMILY_NAMES[top]}の傾向が見られます。細かな分類は、「わからない」が多かったためお休みしました。` : '「わからない」が多かったため、分類はお休みしました。');
  const notice = r.safety === 'READY' ? null : SAFETY_SCREENS[r.safety];
  return h('div', { class: 'result' },
    h('header', { class: 'result-hero' },
      h('p', { class: 'eyebrow' }, 'MY BODY LAB — RESULT'),
      h('section', { 'data-section': '1' },
        h('p', { class: 'fine' }, 'あなたの骨格タイプ'),
        h('h1', { tabindex: '-1' }, t.name),
        known && h('p', { class: 'en' }, `${known.id} ${known.en}`),
        h('p', { class: 'catch' }, t.catch),
        h('div', { class: 'portrait' }, figure(artMarkup(known ? `body:${known.id}` : `body:${top ?? 'S'}`))),
        known ? h('ul', { class: 'features' }, ...known.features.map((x) => h('li', {}, x))) : h('p', {}, typeNote ?? ''),
        fine(NOTES.classification))),
    section('2', 'あなたの身体の魅力', h('p', { class: 'charm' }, t.charm),
      h('div', { class: 'note' }, h('p', {}, 'ボディメイクを楽しみたいときは'), h('p', {}, t.bodyMake), fine(NOTES.bodyMake))),
    section('3', '回答の傾向', chart(r), fine(NOTES.chart)),
    section('4', '身体機能の参考傾向',
      h('p', { class: 'fn' }, h('b', {}, r.fnText.name)), h('p', {}, r.fnText.message),
      r.fn.secondary && h('p', {}, `次に気になっているのは、「${FUNCTIONS[r.fn.secondary].name}」です。`),
      r.code && h('p', { class: 'code' }, h('span', {}, r.code), r.title),
      fine(NOTES.fn)),
    ...(r.training ? trainingSections(r.training, r, a) : notice
      ? [h('section', { class: 'block stop', 'data-section': 'safety' }, h('h2', {}, ...lines(notice.title)), ...notice.body.map((x) => h('p', {}, x)))] : []),
    section('9', '安全のために', h('ul', { class: 'safety' }, ...SAFETY_NOTES.map((x) => h('li', {}, x))), r.training && fine(NOTES.ready),
      h('div', { class: 'row' }, h('a', { class: 'btn quiet', href: `tel:${CONTACT.ambulance}` }, `${CONTACT.ambulance}に電話`), h('a', { class: 'btn quiet', href: `tel:${encodeURIComponent(CONTACT.consult)}` }, `${CONTACT.consult}に相談`)),
      fine(`${CONTACT.consult}（救急安心センター）は、地域によって利用できないことがあります。`)),
    h('section', { class: 'block last', 'data-section': '10' },
      CONTACT.trainerUrl && h('div', {}, h('h2', {}, h('small', {}, '10'), 'トレーナーに相談する'), h('p', {}, '気になることがあれば、お気軽に。相談は任意です。'),
        h('a', { class: 'btn', href: CONTACT.trainerUrl }, 'メールで相談する'), fine('メールアプリが開きます。このチェックの回答や結果は、送られません。')),
      h('div', { class: 'row' }, h('button', { class: 'btn quiet', type: 'button', onclick: actions.restart }, 'もう一度チェック'), h('button', { class: 'btn quiet', type: 'button', onclick: actions.finish }, '終了して回答を消す')),
      fine('結果は保存されません。残したいときは、画面を撮影してください。')));
}
