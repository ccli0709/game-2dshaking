export class BuffManager {
  x2TimeLeft = 0;
  x10TimeLeft = 0;
  autoGuardCharges = 0;

  activate2x(): void {
    this.x2TimeLeft = 15;
  }

  activate10x(): void {
    this.x10TimeLeft = 5;
  }

  activateAutoGuard(): void {
    this.autoGuardCharges = 3;
  }

  consumeAutoGuard(): void {
    if (this.autoGuardCharges > 0) {
      this.autoGuardCharges -= 1;
    }
  }

  getDamageMultiplier(): number {
    let mul = 1;
    if (this.x2TimeLeft > 0) mul *= 2;
    if (this.x10TimeLeft > 0) mul *= 10;
    return mul;
  }

  update(dt: number): void {
    if (this.x2TimeLeft > 0) this.x2TimeLeft = Math.max(0, this.x2TimeLeft - dt);
    if (this.x10TimeLeft > 0) this.x10TimeLeft = Math.max(0, this.x10TimeLeft - dt);
  }

  reset(): void {
    this.x2TimeLeft = 0;
    this.x10TimeLeft = 0;
    this.autoGuardCharges = 0;
  }
}
