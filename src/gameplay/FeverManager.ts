export class FeverManager {
  timeLeft = 0;
  combo = 0;
  totalDamage = 0;

  private readonly baseTapDamage = 65;
  private readonly maxTapsPerSecond = 24;
  private recentTapTimestamps: number[] = [];

  start(seconds: number): void {
    this.timeLeft = seconds;
    this.combo = 0;
    this.totalDamage = 0;
    this.recentTapTimestamps = [];
  }

  update(dt: number): boolean {
    this.timeLeft = Math.max(0, this.timeLeft - dt);
    return this.timeLeft <= 0;
  }

  /**
   * 執行連點攻擊，回傳本次造成的傷害（若超過點擊率上限則回傳 0）
   */
  tap(nowMs: number, multiplier: number): number {
    if (this.timeLeft <= 0) return 0;

    // 過濾 1 秒內的點擊數，防止連點器或異常觸控
    this.recentTapTimestamps = this.recentTapTimestamps.filter((ts) => nowMs - ts < 1000);
    if (this.recentTapTimestamps.length >= this.maxTapsPerSecond) {
      return 0;
    }
    this.recentTapTimestamps.push(nowMs);

    this.combo += 1;
    const comboBonus = 1 + Math.min(this.combo * 0.02, 1.0);
    const dmg = Math.round(this.baseTapDamage * multiplier * comboBonus);
    this.totalDamage += dmg;
    return dmg;
  }
}
