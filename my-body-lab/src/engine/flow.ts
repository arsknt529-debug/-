// 画面の流れ。回答から「次に出す画面の並び」を毎回計算し直すので、戻って答えを変えても矛盾しない。
import { BASE_QUESTIONS, FN_QUESTIONS, SAFETY_QUESTIONS, SUB_QUESTIONS } from '../data/questions.ts';
import { classifyFamily } from './classify.ts';
import { topTies } from './function.ts';
import { evaluateSafety } from './safety.ts';
import type { Answers, BaseId, FnItem, SafetyGroup, SubId } from './types.ts';

export type Step =
  | { kind: 'safety'; id: SafetyGroup }
  | { kind: 'safetyNotice'; id: 'URGENT' | 'REFER' | 'DEFER' }
  | { kind: 'base'; id: BaseId }
  | { kind: 'sub'; id: SubId }
  | { kind: 'fn'; id: FnItem }
  | { kind: 'fnPreference'; id: 'fnPreference' }
  | { kind: 'pref'; id: 'goal' | 'experience' | 'minutes' | 'equipment' }
  | { kind: 'result'; id: 'result' };

const PREFS = ['goal', 'experience', 'minutes', 'equipment'] as const;

export function buildFlow(a: Answers): Step[] {
  const steps: Step[] = [];
  for (const q of SAFETY_QUESTIONS) {
    steps.push({ kind: 'safety', id: q.id });
    // 緊急の項目が選ばれたら、以降の質問は出さない
    if (Array.isArray(a.safety[q.id]) && q.id === 'urgent') return [...steps, { kind: 'safetyNotice', id: 'URGENT' }];
  }
  const answered = SAFETY_QUESTIONS.every((q) => a.safety[q.id] !== undefined);
  const state = evaluateSafety(a.safety);
  if (answered && state !== 'READY') steps.push({ kind: 'safetyNotice', id: state });

  for (const q of BASE_QUESTIONS) steps.push({ kind: 'base', id: q.id });
  const family = BASE_QUESTIONS.every((q) => a.base[q.id]) ? classifyFamily(a.base).family : null;
  if (family) for (const q of SUB_QUESTIONS[family]) steps.push({ kind: 'sub', id: q.id });

  for (const q of FN_QUESTIONS) steps.push({ kind: 'fn', id: q.id });
  if (FN_QUESTIONS.every((q) => a.fn[q.id] !== undefined) && topTies(a.fn).length > 1) steps.push({ kind: 'fnPreference', id: 'fnPreference' });

  // 運動メニューを出さないときは、運動の希望もたずねない
  if (!answered || state === 'READY') for (const id of PREFS) steps.push({ kind: 'pref', id });
  steps.push({ kind: 'result', id: 'result' });
  return steps;
}

export type AnswerValue = string | number | null | readonly string[];

/** 回答を1つ反映した新しい Answers を返す。前提が変わった回答は消す */
export function applyAnswer(a: Answers, step: Step, value: AnswerValue): Answers {
  const next = structuredClone(a) as Answers;
  switch (step.kind) {
    case 'safety': Object.assign(next.safety, { [step.id]: value }); break;
    case 'base': {
      const before = classifyFamily(a.base).family;
      Object.assign(next.base, { [step.id]: value });
      if (classifyFamily(next.base).family !== before) next.sub = {};
      break;
    }
    case 'sub': Object.assign(next.sub, { [step.id]: value }); break;
    case 'fn':
      Object.assign(next.fn, { [step.id]: value });
      if (next.fnPreference && !topTies(next.fn).includes(next.fnPreference)) delete next.fnPreference;
      break;
    case 'fnPreference': next.fnPreference = value as FnItem | null; break;
    case 'pref': Object.assign(next, { [step.id]: value }); break;
    case 'safetyNotice': case 'result': break;
  }
  return next;
}

/** その画面に答え終わっているか */
export function isAnswered(a: Answers, step: Step): boolean {
  switch (step.kind) {
    case 'safety': return a.safety[step.id] !== undefined;
    case 'base': return a.base[step.id] !== undefined;
    case 'sub': return a.sub[step.id] !== undefined;
    case 'fn': return a.fn[step.id] !== undefined;
    case 'fnPreference': return a.fnPreference !== undefined;
    case 'pref': return a[step.id] !== undefined;
    case 'safetyNotice': return step.id !== 'URGENT';
    case 'result': return true;
  }
}
/** 今の回答で開ける最も先の画面。飛び越しを防ぐ */
export function furthestStep(a: Answers): number {
  const flow = buildFlow(a);
  const i = flow.findIndex((s) => !isAnswered(a, s));
  return i === -1 ? flow.length - 1 : i;
}
