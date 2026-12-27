import { BRAND, CONTACT, IS_PROTOTYPE, NOTES, SAFETY_SCREENS } from '../data/copy.ts';
import { BASE_QUESTIONS, EQUIPMENTS, EXPERIENCES, FN_QUESTIONS, GOALS, SAFETY_QUESTIONS, SUB_QUESTIONS, TIMES } from '../data/questions.ts';
import { FUNCTIONS } from '../data/types.ts';
import { classifyFamily } from '../engine/classify.ts';
import { applyAnswer, buildFlow, furthestStep } from '../engine/flow.ts';
import type { AnswerValue, Step } from '../engine/flow.ts';
import { topTies } from '../engine/function.ts';
import { buildResult } from '../engine/result.ts';
import { emptyAnswers } from '../engine/types.ts';
import { artMarkup, heroMarkup } from './art.ts';
import { figure, h, lines } from './dom.ts';
import { resultView } from './result.ts';

// 回答はこの変数だけに置く。localStorage・Cookie・URL・通信には一切出さない。
let answers = emptyAnswers();
/** -1 = トップ。履歴には画面番号だけを入れ、回答は入れない */
let index = -1;
const app = document.getElementById('app')!;

const go = (next: number) => { history.pushState({ step: next }, ''); show(next); };
const back = () => history.back();
function show(next: number, focus = true): void {
  index = next < 0 ? -1 : Math.min(next, furthestStep(answers));
  render(focus);
}
/** 回答を消してトップへ */
function reset(): void {
  answers = emptyAnswers();
  history.pushState({ step: -1 }, '');
  show(-1);
}
function answer(step: Step, value: AnswerValue): void {
  answers = applyAnswer(answers, step, value);
  go(index + 1);
}

window.addEventListener('popstate', (e) => {
  const step = (e.state as { step?: number } | null)?.step ?? -1;
  // 終了後や再読み込み後は回答がないので、質問の途中には戻さない
  show(answers.safety.urgent === undefined && step > 0 ? -1 : step);
});
// 閉じる・別のページへ移るときに回答を消す（戻る操作での復元にも備える）
window.addEventListener('pagehide', () => { answers = emptyAnswers(); index = -1; app.replaceChildren(); });
window.addEventListener('pageshow', (e) => { if (e.persisted) { history.replaceState({ step: -1 }, ''); show(-1, false); } });

// ---- 画面 ----
const badge = () => IS_PROTOTYPE && h('p', { class: 'badge' }, '内部試作・専門家の監修前');

let installEvent: (Event & { prompt: () => Promise<unknown> }) | null = null;
const standalone = () => matchMedia('(display-mode: standalone)').matches || (navigator as { standalone?: boolean }).standalone === true;
window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); installEvent = e as typeof installEvent; if (index === -1) render(false); });
window.addEventListener('appinstalled', () => { installEvent = null; if (index === -1) render(false); });

function installHelp(): HTMLElement | false {
  if (standalone()) return false;
  return h('details', { class: 'install' }, h('summary', {}, 'ホーム画面に追加して使う'),
    installEvent && h('button', { class: 'btn quiet', type: 'button', onclick: () => { void installEvent?.prompt(); installEvent = null; } }, 'このスマートフォンに追加'),
    h('p', {}, h('b', {}, 'iPhone：'), 'Safariの共有ボタンから「ホーム画面に追加」'),
    h('p', {}, h('b', {}, 'Android：'), 'Chromeのメニューから「ホーム画面に追加」'),
    h('p', { class: 'fine' }, '一度開けば、電波のない場所でも使えます。'));
}

function homeView(): HTMLElement {
  return h('div', { class: 'home' },
    h('header', { class: 'brand' }, h('span', {}, BRAND.brand), badge()),
    h('p', { class: 'eyebrow' }, BRAND.serviceJa),
    h('h1', { tabindex: '-1' }, BRAND.service),
    h('div', { class: 'hero' }, figure(heroMarkup())),
    h('p', { class: 'concept' }, ...lines(BRAND.concept)),
    h('p', { class: 'lead' }, '見た目の特徴と、体の動きの感じ方から、あなたに合う運動を見つけるセルフチェックです。'),
    h('button', { class: 'btn', type: 'button', onclick: () => { answers = emptyAnswers(); go(0); } }, 'わたしのカラダを知る'),
    h('ul', { class: 'meta' }, h('li', {}, '無料'), h('li', {}, '登録なし'), h('li', {}, '20問ほど')),
    h('section', { class: 'about' }, h('h2', {}, 'はじめる前に'),
      h('p', {}, NOTES.classification), h('p', {}, NOTES.privacy)),
    installHelp());
}

interface Choice { value: AnswerValue; label: string; note?: string; art?: string }
function choices(step: Step, options: readonly Choice[], current: unknown): HTMLElement {
  const withArt = options.some((o) => o.art);
  return h('div', { class: withArt ? 'options art-options' : 'options' }, ...options.map((o) =>
    h('button', { type: 'button', class: o.art ? 'option has-art' : 'option', 'aria-pressed': String(current === o.value), onclick: () => answer(step, o.value) },
      o.art ? figure(artMarkup(o.art)) : null, h('span', {}, o.label, o.note ? h('small', {}, o.note) : null))));
}

function safetyView(step: Step & { kind: 'safety' }): { title: string; hint?: string; body: Node } {
  const q = SAFETY_QUESTIONS.find((x) => x.id === step.id)!;
  const current = answers.safety[step.id];
  const picked = new Set<string>(Array.isArray(current) ? (current as string[]) : []);
  const next = h('button', { class: 'btn', type: 'button', disabled: picked.size === 0, onclick: () => answer(step, [...picked]) }, '選んだ内容で次へ');
  const boxes = q.items.map((item) => {
    const input = h('input', { type: 'checkbox', checked: picked.has(item.id), onchange: () => { if (input.checked) picked.add(item.id); else picked.delete(item.id); next.disabled = picked.size === 0; none.disabled = unknown.disabled = picked.size > 0; } });
    return h('label', { class: 'check' }, input, h('span', {}, item.label));
  });
  const other = (value: 'none' | 'unknown', label: string) => h('button', { type: 'button', class: 'option', disabled: picked.size > 0, 'aria-pressed': String(current === value), onclick: () => answer(step, value) }, h('span', {}, label));
  const none = other('none', 'どれも当てはまらない'), unknown = other('unknown', 'わからない');
  return { title: q.title, hint: q.hint, body: h('div', {}, h('div', { class: 'checks', role: 'group', 'aria-label': q.title }, ...boxes), next, h('div', { class: 'options split' }, none, unknown)) };
}

function questionParts(step: Step): { title: string; hint?: string; body: Node } {
  switch (step.kind) {
    case 'safety': return safetyView(step);
    case 'base': { const q = BASE_QUESTIONS.find((x) => x.id === step.id)!; return { ...q, body: choices(step, q.options, answers.base[step.id]) }; }
    case 'sub': { const q = SUB_QUESTIONS[classifyFamily(answers.base).family!].find((x) => x.id === step.id)!; return { ...q, body: choices(step, q.options, answers.sub[step.id]) }; }
    case 'fn': { const q = FN_QUESTIONS.find((x) => x.id === step.id)!; return { ...q, body: choices(step, q.options, answers.fn[step.id]) }; }
    case 'fnPreference': return { title: 'まず大切にしたいのは、どれですか？', hint: '同じくらい気になっている項目です。', body: choices(step, [...topTies(answers.fn).map((id) => ({ value: id, label: FUNCTIONS[id].name })), { value: null, label: 'おまかせする' }], answers.fnPreference) };
    case 'pref': { const q = { goal: GOALS, experience: EXPERIENCES, minutes: TIMES, equipment: EQUIPMENTS }[step.id]; return { title: q.title, body: choices(step, q.options, answers[step.id]) }; }
    default: throw new Error('質問の画面ではありません');
  }
}

const CHAPTER: Partial<Record<Step['kind'], string>> = { safety: '体調の確認', base: '見た目の特徴', sub: '見た目の特徴', fn: '動きの感じ方', fnPreference: '動きの感じ方', pref: '運動の希望' };

function questionView(step: Step): HTMLElement {
  const questions = buildFlow(answers).filter((s) => s.kind !== 'safetyNotice' && s.kind !== 'result');
  const n = questions.findIndex((s) => s.id === step.id) + 1;
  // 基本6問の途中では、追加の3問がある前提で数える（進捗が後戻りしないように）
  const total = questions.length + (BASE_QUESTIONS.every((q) => answers.base[q.id]) ? 0 : 3);
  const { title, hint, body } = questionParts(step);
  const fill = h('span', {});
  fill.style.width = `${(n / total) * 100}%`;
  return h('div', { class: 'question' },
    h('header', { class: 'bar' }, h('button', { class: 'back', type: 'button', onclick: back }, '戻る'), h('span', {}, CHAPTER[step.kind] ?? ''), h('span', { class: 'count' }, `${n} / ${total}`)),
    h('div', { class: 'progress', role: 'progressbar', 'aria-label': '質問の進みぐあい', 'aria-valuemin': '1', 'aria-valuemax': String(total), 'aria-valuenow': String(n) }, fill),
    h('h1', { tabindex: '-1' }, title), hint ? h('p', { class: 'hint' }, hint) : null, body);
}

function noticeView(step: Step & { kind: 'safetyNotice' }): HTMLElement {
  const s = SAFETY_SCREENS[step.id];
  const call = (n: string, label: string, cls: string) => h('a', { class: cls, href: `tel:${encodeURIComponent(n)}` }, label);
  return h('div', { class: `notice ${step.id.toLowerCase()}`, 'data-safety': step.id },
    h('header', { class: 'bar' }, h('button', { class: 'back', type: 'button', onclick: back }, '戻る')),
    h('h1', { tabindex: '-1' }, ...lines(s.title)), ...s.body.map((t) => h('p', {}, t)),
    step.id === 'URGENT' && call(CONTACT.ambulance, `${CONTACT.ambulance}に電話する`, 'btn alert'),
    call(CONTACT.consult, `迷ったら ${CONTACT.consult}`, 'btn quiet'),
    h('p', { class: 'fine' }, `${CONTACT.consult}（救急安心センター）は、地域によって利用できないことがあります。`),
    step.id !== 'URGENT' && h('div', { class: 'aside' }, h('p', {}, '見た目の特徴と体の感じ方のチェックは、続けられます。運動メニューは表示しません。'),
      h('button', { class: 'btn quiet', type: 'button', onclick: () => go(index + 1) }, '運動メニューなしで続ける')),
    h('button', { class: 'text-link', type: 'button', onclick: reset }, '終了して回答を消す'));
}

function render(focus: boolean): void {
  const step = index < 0 ? null : buildFlow(answers)[index];
  const view = !step ? homeView() : step.kind === 'result' ? resultView(buildResult(answers), answers, { restart: reset, finish: reset })
    : step.kind === 'safetyNotice' ? noticeView(step) : questionView(step);
  app.replaceChildren(view);
  document.body.dataset.screen = step ? step.kind : 'home';
  if (!focus) return;
  window.scrollTo(0, 0);
  // 画面が変わったことを読み上げに伝える
  view.querySelector('h1')?.focus({ preventScroll: true });
}

history.replaceState({ step: -1 }, '');
history.scrollRestoration = 'manual';
render(false);

if ('serviceWorker' in navigator && window.isSecureContext) navigator.serviceWorker.register('./sw.js').catch(() => { /* 登録できなくても通常のWebページとして使える */ });
