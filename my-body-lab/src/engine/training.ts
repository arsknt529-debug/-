// トレーニングの生成。54通りの固定メニューは持たず、機能傾向・目的・経験・時間・器具から組み立てる。
// 骨格タイプは引数に取らない（外見から筋力や代謝を推定しないため）。
import { EXERCISES, FN_LIMITS, FN_PRIORITY, GOAL_PRIORITY, LEVEL, PRESCRIPTION as P, WEEKS } from '../data/exercises.ts';
import type { ExerciseId, Phase } from '../data/exercises.ts';
import type { FunctionResult } from './function.ts';
import type { Equipment, Experience, FnItem, Goal, Minutes, SafetyState } from './types.ts';

export interface TrainingRequest {
  safety: SafetyState;
  fn: FunctionResult;
  goal: Goal;
  experience: Experience;
  minutes: Minutes;
  equipment: Equipment;
}
export interface PlanItem { id: ExerciseId; reps: number; sets: number; restSeconds: number; alternative: ExerciseId | null }
export interface WeekPlan { week: number; theme: string; text: string; items: PlanItem[]; estimatedMinutes: number }
export interface TrainingPlan {
  items: PlanItem[];
  estimatedMinutes: number;
  frequency: number;
  intensity: { rpe: string; text: string };
  /** 月曜はじまりの7日 */
  schedule: ('training' | 'rest')[];
  weeks: WeekPlan[];
}

const PHASES: readonly Phase[] = ['prepare', 'balance', 'strength', 'cardio'];

/** 使える種目か（器具・難易度・気になる項目による制限） */
export function isAvailable(id: ExerciseId, { fn, experience, equipment }: Pick<TrainingRequest, 'fn' | 'experience' | 'equipment'>): boolean {
  const e = EXERCISES[id];
  return e.setup[equipment] !== undefined && e.difficulty <= LEVEL[experience]
    && !FN_LIMITS.some((l) => (fn.scores[l.fn] ?? 0) >= l.minScore && l.exclude.includes(id));
}

/** 機能（主）と目的を交互に、2巡ごとに機能（副）を並べた候補。気になる項目がない F は目的を先にする */
function candidates({ fn, goal }: TrainingRequest): ExerciseId[] {
  const primary = fn.primary ? FN_PRIORITY[fn.primary] : [];
  const secondary = fn.secondary ? FN_PRIORITY[fn.secondary as FnItem] : [];
  const goals = GOAL_PRIORITY[goal];
  const out: (ExerciseId | undefined)[] = [];
  for (let i = 0; i < 8; i++) {
    out.push(...(fn.primary === 'F' ? [goals[i], primary[i]] : [primary[i], goals[i]]));
    if (i % 2 === 1) out.push(secondary[(i - 1) / 2]);
  }
  // 候補が尽きて時間が余るときは、基本の種目で補う
  out.push(...secondary, ...FN_PRIORITY.F, ...GOAL_PRIORITY.health, ...FN_PRIORITY.D);
  return out.filter((id): id is ExerciseId => id !== undefined);
}

function itemSeconds(item: PlanItem): number {
  const { dose } = EXERCISES[item.id];
  return P.transitionSeconds + item.sets * item.reps * dose.seconds * (dose.perSide ? 2 : 1) + (item.sets - 1) * item.restSeconds;
}
const totalSeconds = (items: readonly PlanItem[], minutes: Minutes) => P.reserve[minutes] * 60 + items.reduce((n, i) => n + itemSeconds(i), 0);
const toMinutes = (seconds: number) => Math.ceil(seconds / 60);

export function generateTraining(req: TrainingRequest): TrainingPlan | null {
  if (req.safety !== 'READY') return null;
  const { experience, minutes } = req;
  const level = LEVEL[experience] - 1;
  const budget = minutes * 60;

  const build = (id: ExerciseId): PlanItem => {
    const e = EXERCISES[id];
    const alt = e.alternative;
    return {
      id,
      reps: id === 'walking' ? P.walkingMinutes[minutes][level]! : e.dose.byExperience[level]!,
      sets: Math.min(e.maxSets, e.phase === 'strength' ? P.sets[minutes][level]! : P.lightSets[minutes]),
      restSeconds: P.restSeconds[e.phase],
      alternative: isAvailable(alt, req) ? alt : null,
    };
  };

  const items: PlanItem[] = [];
  const has = (id: ExerciseId) => items.some((i) => i.id === id);
  // 使えない種目は、使える代替種目に置き換える
  const usable = candidates(req).map((c) => [c, EXERCISES[c].alternative].find((x) => isAvailable(x, req))).filter((id) => id !== undefined);
  // 15分以上なら、筋力の種目を必ず1つ入れる
  const strength = minutes > 5 ? usable.find((id) => EXERCISES[id].phase === 'strength') : undefined;
  for (const id of strength ? [strength, ...usable] : usable) {
    if (items.length >= P.maxExercises[minutes]) break;
    if (has(id)) continue;
    const item = build(id);
    if (totalSeconds([...items, item], minutes) <= budget * P.firstWeekFill[minutes]) items.push(item);
  }
  // 時間に余裕があれば、体への負担が軽い準備・バランスの種目だけセットを足す
  for (const item of items) {
    const e = EXERCISES[item.id];
    if (minutes === 5 || (e.phase !== 'prepare' && e.phase !== 'balance') || item.sets >= e.maxSets) continue;
    item.sets += 1;
    if (totalSeconds(items, minutes) > budget * P.firstWeekFill[minutes]) item.sets -= 1;
  }
  items.sort((a, b) => PHASES.indexOf(EXERCISES[a.id].phase) - PHASES.indexOf(EXERCISES[b.id].phase));

  const weeks = WEEKS.map(({ week, theme, text, change }): WeekPlan => {
    const next = items.map((i) => ({ ...i }));
    const tryChange = (item: PlanItem, key: 'reps' | 'sets', by: number) => {
      item[key] += by;
      if (totalSeconds(next, minutes) > budget) item[key] -= by;
    };
    if (change !== 'base') for (const i of next) tryChange(i, 'reps', EXERCISES[i.id].dose.unit === '回' ? 2 : 1);
    if (change === 'sets') for (const i of next) {
      const e = EXERCISES[i.id];
      if (e.phase === 'strength' && i.sets < e.maxSets) tryChange(i, 'sets', 1);
    }
    return { week, theme, text, items: next, estimatedMinutes: toMinutes(totalSeconds(next, minutes)) };
  });

  const frequency = P.frequency[experience];
  const days: readonly number[] = P.days[frequency];
  return {
    items,
    estimatedMinutes: toMinutes(totalSeconds(items, minutes)),
    frequency,
    intensity: P.intensity[experience],
    schedule: Array.from({ length: 7 }, (_, d) => (days.includes(d) ? 'training' : 'rest')),
    weeks,
  };
}
