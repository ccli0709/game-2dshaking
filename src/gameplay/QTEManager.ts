import type { JudgeResult } from '../core/StateMachine';

export interface QTETarget {
  /** 畫布相對座標 0~1 */
  nx: number;
  ny: number;
  innerRadius: number;
  outerStartRadius: number;
  currentRadius: number;
  shrinkDuration: number;
  elapsed: number;
  isSpecial: boolean;
  resolved: boolean;
}

export class QTEManager {
  activeTarget: QTETarget | null = null;
  roundIndex = 0; // 0 ~ 9
  results: (JudgeResult['grade'] | null)[] = Array(10).fill(null);
  accumulatedFeverSeconds = 0;

  private readonly perfectTolerance = 5.5;
  private readonly baseCounterDamage = 180;

  resetRound(): void {
    this.roundIndex = 0;
    this.results = Array(10).fill(null);
    this.accumulatedFeverSeconds = 0;
    this.activeTarget = null;
  }

  spawnNext(shrinkDuration = 1.15): QTETarget {
    const isSpecial = this.roundIndex === 3; // 第 4 格為特殊大招節點
    const innerRadius = 44;
    const outerStartRadius = 118;

    this.activeTarget = {
      nx: 0.22 + Math.random() * 0.56,
      ny: 0.36 + Math.random() * 0.32,
      innerRadius,
      outerStartRadius,
      currentRadius: outerStartRadius,
      shrinkDuration,
      elapsed: 0,
      isSpecial,
      resolved: false,
    };
    return this.activeTarget;
  }

  /**
   * 更新收縮狀態；若超過時間回傳 miss 結果，若觸發自動格擋回傳 perfect 結果
   */
  update(dt: number, autoGuardActive: boolean): { result: JudgeResult; consumedAutoGuard: boolean } | null {
    const t = this.activeTarget;
    if (!t || t.resolved) return null;

    t.elapsed += dt;
    const progress = Math.min(1, t.elapsed / t.shrinkDuration);
    t.currentRadius = t.outerStartRadius * (1 - progress);

    // 自動格擋：外圓接近內圓時自動觸發 Perfect
    if (autoGuardActive && Math.abs(t.currentRadius - t.innerRadius) <= 3.5) {
      return {
        result: this.resolveHit(1, true),
        consumedAutoGuard: true,
      };
    }

    if (progress >= 1) {
      return {
        result: this.markMiss(),
        consumedAutoGuard: false,
      };
    }

    return null;
  }

  /**
   * 玩家點擊畫布座標 (px, py)，檢查是否擊中當前圓環
   */
  handleTap(px: number, py: number, canvasWidth: number, canvasHeight: number, multiplier: number): JudgeResult | null {
    const t = this.activeTarget;
    if (!t || t.resolved) return null;

    const cx = t.nx * canvasWidth;
    const cy = t.ny * canvasHeight;
    const dist = Math.hypot(px - cx, py - cy);
    const hitLimit = Math.max(t.currentRadius, t.innerRadius) + 28;

    if (dist > hitLimit) return null;

    return this.resolveHit(multiplier, false);
  }

  private resolveHit(multiplier: number, forcePerfect: boolean): JudgeResult {
    const t = this.activeTarget!;
    t.resolved = true;

    const r = forcePerfect ? t.innerRadius : t.currentRadius;
    const diff = Math.abs(r - t.innerRadius);
    const bonusSec = t.isSpecial ? 2 : 1;

    // 1. 完美重合
    if (diff <= this.perfectTolerance) {
      const res: JudgeResult = {
        grade: 'perfect',
        effectRatio: 1,
        isValidAttack: true,
        feverSeconds: bonusSec,
        counterDamage: Math.round(this.baseCounterDamage * (t.isSpecial ? 2 : 1) * multiplier),
      };
      this.recordResult(res);
      return res;
    }

    // 2. 外圓仍在內圓之外 (Early)
    if (r > t.innerRadius + this.perfectTolerance) {
      const ratio = Math.max(0, 1 - (r - t.innerRadius) / (t.outerStartRadius - t.innerRadius));
      if (ratio >= 0.7) {
        const res: JudgeResult = {
          grade: 'good',
          effectRatio: ratio,
          isValidAttack: true,
          feverSeconds: 1,
          counterDamage: Math.round(this.baseCounterDamage * ratio * multiplier),
        };
        this.recordResult(res);
        return res;
      }

      // 太早點視為失誤
      return this.markMiss();
    }

    // 3. 外圓在內圓裡面點擊 (Late / Inside)：算一次有效攻擊，依比例降低效果
    const ratio = Math.max(0.1, r / t.innerRadius);
    const res: JudgeResult = {
      grade: 'late',
      effectRatio: ratio,
      isValidAttack: true,
      feverSeconds: 1,
      counterDamage: Math.round(this.baseCounterDamage * ratio * multiplier),
    };
    this.recordResult(res);
    return res;
  }

  private markMiss(): JudgeResult {
    const t = this.activeTarget!;
    t.resolved = true;
    const res: JudgeResult = {
      grade: 'miss',
      effectRatio: 0,
      isValidAttack: false,
      feverSeconds: 0,
      counterDamage: 0,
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
