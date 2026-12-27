// 安全性の判定。すべての処理に優先する。
import type { Answers, SafetyAnswer, SafetyState } from './types.ts';

const selected = (a: SafetyAnswer | undefined) => Array.isArray(a) && a.length > 0;

/** READY になるのは、3問すべてで「どれも当てはまらない」を明示的に選んだときだけ */
export function evaluateSafety({ urgent, refer, defer }: Answers['safety']): SafetyState {
  if (selected(urgent)) return 'URGENT';
  if (selected(refer) || urgent !== 'none' || refer !== 'none') return 'REFER';
  if (selected(defer)) return 'DEFER';
  return defer === 'none' ? 'READY' : 'REFER';
}
