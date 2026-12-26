export type GamePhase = 'READY' | 'GUARD_PHASE' | 'FEVER_TIME' | 'STAGE_CLEAR';

export type JudgeGrade = 'perfect' | 'good' | 'late' | 'miss';

export interface JudgeResult {
  grade: JudgeGrade;
  /** 0 ~ 1 效果比例 */
  effectRatio: number;
  /** 是否計為有效攻擊（+1 秒 Fever Time，特殊節點可加倍） */
  isValidAttack: boolean;
  /** 獲得的 Fever 秒數 */
  feverSeconds: number;
  /** 反擊傷害 */
  counterDamage: number;
}

export class StateMachine {
  phase: GamePhase = 'READY';

  setPhase(next: GamePhase): void {
    this.phase = next;
  }
}
