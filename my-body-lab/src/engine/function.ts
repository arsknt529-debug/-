// 身体機能の傾向
import type { Answers, FnId, FnItem } from './types.ts';

/** 同点で本人の希望がないときの優先順 */
export const FN_TIE_ORDER: readonly FnItem[] = ['E', 'D', 'A', 'B', 'C'];

export interface FunctionResult {
  status: 'decided' | 'hold';
  primary: FnId | null;
  secondary: FnItem | null;
  scores: Partial<Record<FnItem, number>>;
}

function known(fn: Answers['fn']): Partial<Record<FnItem, number>> {
  const scores: Partial<Record<FnItem, number>> = {};
  for (const id of FN_TIE_ORDER) {
    const v = fn[id];
    if (typeof v === 'number') scores[id] = v;
  }
  return scores;
}

/** 首位が同点の項目。2つ以上のときだけ本人の希望をたずねる */
export function topTies(fn: Answers['fn']): FnItem[] {
  const scores = known(fn);
  const max = Math.max(0, ...Object.values(scores));
  return max === 0 ? [] : FN_TIE_ORDER.filter((id) => scores[id] === max);
}

export function evaluateFunction({ fn, fnPreference }: Pick<Answers, 'fn' | 'fnPreference'>): FunctionResult {
  const scores = known(fn);
  const positive = FN_TIE_ORDER.filter((id) => (scores[id] ?? 0) > 0);
  if (positive.length === 0) {
    const allZero = FN_TIE_ORDER.every((id) => scores[id] === 0);
    return allZero ? { status: 'decided', primary: 'F', secondary: null, scores } : { status: 'hold', primary: null, secondary: null, scores };
  }
  const order = (id: FnItem) => (id === fnPreference ? -1 : FN_TIE_ORDER.indexOf(id));
  positive.sort((a, b) => scores[b]! - scores[a]! || order(a) - order(b));
  return { status: 'decided', primary: positive[0]!, secondary: positive[1] ?? null, scores };
}
