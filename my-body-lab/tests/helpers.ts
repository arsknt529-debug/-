import type { Answers, FnAnswer, FnId, FnItem, TypeId } from '../src/engine/types.ts';
import { emptyAnswers } from '../src/engine/types.ts';

export const TYPE_IDS: TypeId[] = ['S1', 'S2', 'S3', 'W1', 'W2', 'W3', 'N1', 'N2', 'N3'];
export const FN_IDS: FnId[] = ['A', 'B', 'C', 'D', 'E', 'F'];
export const FN_ITEMS: FnItem[] = ['A', 'B', 'C', 'D', 'E'];
export const READY = { urgent: 'none', refer: 'none', defer: 'none' } as const;

/** 指定した組み合わせになる回答を、質問への回答として作る */
export function answersFor(type: TypeId, fn: FnId, over: Partial<Answers> = {}): Answers {
  const f = type[0] as 'S' | 'W' | 'N';
  const s = Number(type[1]) as 1 | 2 | 3;
  const scores = Object.fromEntries(FN_ITEMS.map((i) => [i, i === fn ? 2 : 0])) as Record<FnItem, FnAnswer>;
  return { ...emptyAnswers(), safety: READY, base: { q1: f, q2: f, q3: f, q4: f, q5: f, q6: f }, sub: { s1: s, s2: s, s3: s }, fn: scores,
    goal: 'health', experience: 'beginner', minutes: 15, equipment: 'home', ...over };
}
/** 全組み合わせ */
export function* product<T>(values: readonly T[], n: number): Generator<T[]> {
  if (n === 0) { yield []; return; }
  for (const rest of product(values, n - 1)) for (const v of values) yield [...rest, v];
}
