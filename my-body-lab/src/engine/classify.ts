// 骨格タイプの判定
import { BASE_QUESTIONS } from '../data/questions.ts';
import type { Answers, Family, SubId, SubNo, TypeId } from './types.ts';

export const FAMILIES: readonly Family[] = ['S', 'W', 'N'];
const SUB_IDS: readonly SubId[] = ['s1', 's2', 's3'];
const MIN_BASE_ANSWERS = 4;
const MIN_LEAD = 2;
const MIN_SUB_ANSWERS = 2;
const MIN_SUB_SCORE = 2;

export interface FamilyResult {
  status: 'decided' | 'mix' | 'hold';
  family: Family | null;
  scores: Record<Family, number>;
  /** 有効回答の配点合計（X と未回答を除く） */
  validPoints: number;
  validCount: number;
}

export function classifyFamily(base: Answers['base']): FamilyResult {
  const scores: Record<Family, number> = { S: 0, W: 0, N: 0 };
  let validPoints = 0;
  let validCount = 0;
  for (const q of BASE_QUESTIONS) {
    const a = base[q.id];
    if (!a || a === 'X') continue;
    scores[a] += q.weight;
    validPoints += q.weight;
    validCount += 1;
  }
  const result = (status: FamilyResult['status'], family: Family | null = null): FamilyResult => ({ status, family, scores, validPoints, validCount });
  if (validCount < MIN_BASE_ANSWERS) return result('hold');
  const ranked = [...FAMILIES].sort((a, b) => scores[b] - scores[a]) as [Family, Family, Family];
  const top = scores[ranked[0]];
  return top * 2 >= validPoints && top - scores[ranked[1]] >= MIN_LEAD ? result('decided', ranked[0]) : result('mix');
}

export interface TypeResult { status: 'decided' | 'mix' | 'hold'; typeId: TypeId | null; family: FamilyResult }

export function classifyType(answers: Pick<Answers, 'base' | 'sub'>): TypeResult {
  const family = classifyFamily(answers.base);
  if (family.status !== 'decided' || !family.family) return { status: family.status, typeId: null, family };
  const counts: Record<SubNo, number> = { 1: 0, 2: 0, 3: 0 };
  let valid = 0;
  for (const id of SUB_IDS) {
    const a = answers.sub[id];
    if (!a || a === 'X') continue;
    counts[a] += 1;
    valid += 1;
  }
  if (valid < MIN_SUB_ANSWERS) return { status: 'hold', typeId: null, family };
  // 3問1点ずつなので、2点以上なら必ず単独首位になる
  const top = ([1, 2, 3] as const).find((n) => counts[n] >= MIN_SUB_SCORE);
  return top ? { status: 'decided', typeId: `${family.family}${top}`, family } : { status: 'mix', typeId: null, family };
}

/** 回答傾向（合計100の整数）。有効回答がなければ null */
export function tendencyPercent({ scores, validPoints }: FamilyResult): Record<Family, number> | null {
  if (validPoints === 0) return null;
  const raw = FAMILIES.map((f) => ({ f, exact: (scores[f] * 100) / validPoints }));
  const out = Object.fromEntries(raw.map(({ f, exact }) => [f, Math.floor(exact)])) as Record<Family, number>;
  // 端数は小数部の大きい順に配り、合計を100にそろえる
  let rest = 100 - FAMILIES.reduce((n, f) => n + out[f], 0);
  for (const { f } of [...raw].sort((a, b) => (b.exact % 1) - (a.exact % 1))) if (rest-- > 0) out[f] += 1;
  return out;
}
