import type { JudgeResult } from '../core/StateMachine';
import type { VocabQuestion } from './VocabManager';

export interface QTEChoiceNode {
  index: number;
  /** 畫布相對座標 0~1 */
  nx: number;
  ny: number;
  label: string;
  isCorrect: boolean;
}

export interface QTETarget {
  choices: QTEChoiceNode[];
  question: VocabQuestion;
  innerRadius: number;
  outerStartRadius: number;
  currentRadius: number;
  previewDuration: number;
  shrinkDuration: number;
  elapsed: number;
  isSpecial: boolean;
  resolved: boolean;
}

const CHOICE_LAYOUTS: Array<Array<{ nx: number; ny: number }>> = [
  [
    { nx: 0.2, ny: 0.61 },
    { nx: 0.5, ny: 0.66 },
    { nx: 0.8, ny: 0.61 },
  ],
  [
    { nx: 0.21, ny: 0.65 },
    { nx: 0.5, ny: 0.58 },
    { nx: 0.79, ny: 0.65 },
  ],
];

export class QTEManager {
  activeTarget: QTETarget | null = null;
  roundIndex = 0; // 0 ~ 9
  results: (JudgeResult['grade'] | null)[] = Array(10).fill(null);
  accumulatedFeverSeconds = 0;

  private readonly perfectTolerance = 6;
  private readonly baseCounterDamage = 200;

  resetRound(): void {
    this.roundIndex = 0;
    this.results = Array(10).fill(null);
    this.accumulatedFeverSeconds = 0;
    this.activeTarget = null;
  }

  spawnNext(question: VocabQuestion, shrinkDuration = 1.25, previewDuration = 0.95): QTETarget {
    const isSpecial = this.roundIndex === 3 || question.isUltimateChance;
    const innerRadius = 42;
    const outerStartRadius = 72;
    const layout = CHOICE_LAYOUTS[this.roundIndex % CHOICE_LAYOUTS.length];

    const choices: QTEChoiceNode[] = question.options.map((label, idx) => ({
      index: idx,
      nx: layout[idx].nx,
      ny: layout[idx].ny,
      label,
      isCorrect: idx === question.correctIndex,
    }));

    this.activeTarget = {
      choices,
      question,
      innerRadius,
      outerStartRadius,
      currentRadius: outerStartRadius,
      previewDuration,
      shrinkDuration,
      elapsed: 0,
      isSpecial,
      resolved: false,
    };
    return this.activeTarget;
  }

  isInPreview(t: QTETarget): boolean {
    return t.elapsed < t.previewDuration;
  }

  getPreviewProgress(t: QTETarget): number {
    if (t.previewDuration <= 0) return 1;
    return Math.min(1, t.elapsed / t.previewDuration);
  }

  /**
   * 更新預讀與收縮狀態；超過時間回傳 miss，觸發自動格擋回傳 perfect
   */
  update(
    dt: number,
    autoGuardActive: boolean,
  ): { result: JudgeResult; consumedAutoGuard: boolean } | null {
    const t = this.activeTarget;
    if (!t || t.resolved) return null;

    t.elapsed += dt;

    if (t.elapsed < t.previewDuration) {
      t.currentRadius = t.outerStartRadius;
      return null;
    }

    const shrinkElapsed = t.elapsed - t.previewDuration;
    const progress = Math.min(1, shrinkElapsed / t.shrinkDuration);
    t.currentRadius = t.outerStartRadius * (1 - progress);

    if (autoGuardActive && Math.abs(t.currentRadius - t.innerRadius) <= 4) {
      return {
        result: this.resolveCorrectHit(1, true, t.question.correctIndex),
        consumedAutoGuard: true,
      };
    }

    if (progress >= 1) {
      return {
        result: this.markMiss(false, undefined),
        consumedAutoGuard: false,
      };
    }

    return null;
  }

  /**
   * 玩家點擊畫布座標 (px, py)，檢查是否擊中 3 個選項之一
   */
  handleTap(
    px: number,
    py: number,
    canvasWidth: number,
    canvasHeight: number,
    multiplier: number,
  ): JudgeResult | null {
    const t = this.activeTarget;
    if (!t || t.resolved) return null;

    const hitLimit = Math.max(t.currentRadius, t.innerRadius) + 16;
    let bestChoice: QTEChoiceNode | null = null;
    let bestDist = Infinity;

    for (const c of t.choices) {
      const cx = c.nx * canvasWidth;
      const cy = c.ny * canvasHeight;
      const dist = Math.hypot(px - cx, py - cy);
      if (dist <= hitLimit && dist < bestDist) {
        bestDist = dist;
        bestChoice = c;
      }
    }

    if (!bestChoice) return null;

    if (!bestChoice.isCorrect) {
      return this.markMiss(true, bestChoice.index);
    }

    return this.resolveCorrectHit(multiplier, false, bestChoice.index);
  }

  /**
   * 玩家透過鍵盤選擇選項 (0: 左, 1: 中/上, 2: 右)
   */
  handleChoiceIndex(choiceIndex: number, multiplier: number): JudgeResult | null {
    const t = this.activeTarget;
    if (!t || t.resolved) return null;
    const choice = t.choices[choiceIndex];
    if (!choice) return null;

    if (!choice.isCorrect) {
      return this.markMiss(true, choice.index);
    }

    return this.resolveCorrectHit(multiplier, false, choice.index);
  }

  private resolveCorrectHit(
    multiplier: number,
    forcePerfect: boolean,
    tappedIndex: number,
  ): JudgeResult {
    const t = this.activeTarget!;
    t.resolved = true;

    const isUltimate = t.question.isUltimateChance;
    const ultDamageMult = isUltimate ? 2.5 : t.isSpecial ? 1.8 : 1;
    const ultFeverBonus = isUltimate ? 2 : t.isSpecial ? 2 : 1;

    // 預讀期搶答：直接算 Good (85%)
    if (!forcePerfect && this.isInPreview(t)) {
      const ratio = 0.85;
      const res: JudgeResult = {
        grade: 'good',
        effectRatio: ratio,
        isValidAttack: true,
        feverSeconds: ultFeverBonus,
        counterDamage: Math.round(this.baseCounterDamage * ratio * ultDamageMult * multiplier),
        isUltimate,
        tappedIndex,
      };
      this.recordResult(res);
      return res;
    }

    const r = forcePerfect ? t.innerRadius : t.currentRadius;
    const diff = Math.abs(r - t.innerRadius);

    // 1. 完美重合
    if (diff <= this.perfectTolerance) {
      const res: JudgeResult = {
        grade: 'perfect',
        effectRatio: 1,
        isValidAttack: true,
        feverSeconds: ultFeverBonus,
        counterDamage: Math.round(this.baseCounterDamage * ultDamageMult * multiplier),
        isUltimate,
        tappedIndex,
      };
      this.recordResult(res);
      return res;
    }

    // 2. 外圓仍在內圓之外 (Early)
    if (r > t.innerRadius + this.perfectTolerance) {
      const ratio = Math.max(0.45, 1 - (r - t.innerRadius) / (t.outerStartRadius - t.innerRadius));
      const res: JudgeResult = {
        grade: 'good',
        effectRatio: ratio,
        isValidAttack: true,
        feverSeconds: isUltimate ? 2 : 1,
        counterDamage: Math.round(this.baseCounterDamage * ratio * ultDamageMult * multiplier),
        isUltimate,
        tappedIndex,
      };
      this.recordResult(res);
      return res;
    }

    // 3. 外圓在內圓裡面點擊 (Late / Inside)：保底有效攻擊
    const ratio = Math.max(0.2, r / t.innerRadius);
    const res: JudgeResult = {
      grade: 'late',
      effectRatio: ratio,
      isValidAttack: true,
      feverSeconds: isUltimate ? 2 : 1,
      counterDamage: Math.round(this.baseCounterDamage * ratio * ultDamageMult * multiplier),
      isUltimate,
      tappedIndex,
    };
    this.recordResult(res);
    return res;
  }

  private markMiss(isWrongAnswer: boolean, tappedIndex?: number): JudgeResult {
    const t = this.activeTarget!;
    t.resolved = true;
    const res: JudgeResult = {
      grade: 'miss',
      effectRatio: 0,
      isValidAttack: false,
      feverSeconds: 0,
      counterDamage: 0,
      isWrongAnswer,
      tappedIndex,
    };
    this.recordResult(res);
    return res;
  }

  private recordResult(res: JudgeResult): void {
    this.results[this.roundIndex] = res.grade;
    this.accumulatedFeverSeconds += res.feverSeconds;
    this.roundIndex += 1;
  }

  isRoundComplete(): boolean {
    return this.roundIndex >= 10;
  }
}
