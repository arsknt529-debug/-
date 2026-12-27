// 統合判定。画面はこの関数だけを呼ぶ。安全性は必ずここで評価するので、画面側から迂回できない。
import { BODY_TYPES, FUNCTIONS, HOLD_FUNCTION, HOLD_TYPE, MIX_TYPE } from '../data/types.ts';
import { classifyType, tendencyPercent } from './classify.ts';
import { evaluateFunction } from './function.ts';
import { evaluateSafety } from './safety.ts';
import { generateTraining } from './training.ts';
import type { Answers } from './types.ts';

export function buildResult(answers: Answers) {
  const safety = evaluateSafety(answers.safety);
  const type = classifyType(answers);
  const fn = evaluateFunction(answers);
  const { goal, experience, minutes, equipment } = answers;
  const training = goal && experience && minutes && equipment ? generateTraining({ safety, fn, goal, experience, minutes, equipment }) : null;

  const typeText = type.typeId ? BODY_TYPES[type.typeId] : type.status === 'mix' ? MIX_TYPE : HOLD_TYPE;
  const fnText = fn.primary ? FUNCTIONS[fn.primary] : HOLD_FUNCTION;
  return {
    safety, type, fn, training, typeText, fnText,
    /** 54通りの組み合わせ番号（例 S2-A）。どちらかが判定保留・ミックスなら null */
    code: type.typeId && fn.primary ? `${type.typeId}-${fn.primary}` : null,
    title: `${typeText.name} × ${fnText.name}`,
    tendency: tendencyPercent(type.family),
  };
}
export type Result = ReturnType<typeof buildResult>;
