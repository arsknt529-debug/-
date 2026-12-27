// 判定エンジンと画面が共有する型。DOM には依存しない。

export type Family = 'S' | 'W' | 'N';
export type SubNo = 1 | 2 | 3;
export type TypeId = `${Family}${SubNo}`;
export type FamilyAnswer = Family | 'X';
export type SubAnswer = SubNo | 'X';

/** 機能傾向。F は「大きな制限の自覚なし」 */
export type FnItem = 'A' | 'B' | 'C' | 'D' | 'E';
export type FnId = FnItem | 'F';
export type FnAnswer = 0 | 1 | 2 | 'X';

export type SafetyState = 'URGENT' | 'REFER' | 'DEFER' | 'READY';
export type SafetyGroup = 'urgent' | 'refer' | 'defer';
/** none = 「どれも当てはまらない」を明示的に選択、unknown = わからない */
export type SafetyAnswer = 'none' | 'unknown' | readonly string[];

export type Goal = 'health' | 'posture' | 'hipLeg' | 'backShoulder' | 'body' | 'walk';
export type Experience = 'beginner' | 'occasional' | 'regular';
export type Minutes = 5 | 15 | 30;
export type Equipment = 'home' | 'band' | 'gym';

export type BaseId = 'q1' | 'q2' | 'q3' | 'q4' | 'q5' | 'q6';
export type SubId = 's1' | 's2' | 's3';

/** 利用者の回答。メモリ上にだけ置き、保存も送信もしない */
export interface Answers {
  safety: Partial<Record<SafetyGroup, SafetyAnswer>>;
  base: Partial<Record<BaseId, FamilyAnswer>>;
  sub: Partial<Record<SubId, SubAnswer>>;
  fn: Partial<Record<FnItem, FnAnswer>>;
  /** 同点のとき、本人が優先したい項目。null = おまかせ */
  fnPreference?: FnItem | null;
  goal?: Goal;
  experience?: Experience;
  minutes?: Minutes;
  equipment?: Equipment;
}

export const emptyAnswers = (): Answers => ({ safety: {}, base: {}, sub: {}, fn: {} });
