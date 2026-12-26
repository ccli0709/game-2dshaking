/**
 * 2D 阻尼彈簧物理系統 (Damped Spring)
 * 驅動立繪部位（身體、頭髮、胸甲、武器）的二次物理晃動
 */
export class Spring2D {
  x = 0;
  y = 0;
  vx = 0;
  vy = 0;

  constructor(
    public readonly stiffness = 260,
    public readonly damping = 14,
  ) {}

  impulse(ix: number, iy: number): void {
    this.vx += ix;
    this.vy += iy;
  }

  update(dt: number): void {
    const clampedDt = Math.min(dt, 0.05);
    const ax = -this.stiffness * this.x - this.damping * this.vx;
    const ay = -this.stiffness * this.y - this.damping * this.vy;

    this.vx += ax * clampedDt;
    this.vy += ay * clampedDt;
    this.x += this.vx * clampedDt;
    this.y += this.vy * clampedDt;
  }

  reset(): void {
    this.x = 0;
    this.y = 0;
    this.vx = 0;
    this.vy = 0;
  }
}

export class JiggleRig {
  readonly body = new Spring2D(280, 18);
  readonly head = new Spring2D(240, 12);
  readonly chest = new Spring2D(210, 9.5);
  readonly hair = new Spring2D(120, 6.0);
  readonly frontHair = new Spring2D(140, 5.8);
  readonly sword = new Spring2D(280, 14);
  readonly swordSwing = new Spring2D(150, 7.5);

  chestBroken = false;

  /** 受擊時依強度對各部位施加不同方向的彈簧衝量 */
  triggerHit(power = 1): void {
    const dirX = Math.random() > 0.5 ? 1 : -1;
    const chestMul = this.chestBroken ? 1.45 : 1;
    const headAngle = Math.random() * Math.PI * 2;
    this.body.impulse(dirX * 220 * power, 140 * power);
    this.head.impulse(Math.cos(headAngle) * 260 * power, Math.sin(headAngle) * 220 * power);
    this.chest.impulse(dirX * 360 * power * chestMul, -420 * power * chestMul);
    this.hair.impulse((Math.random() - 0.5) * 420 * power, -260 * power + (Math.random() - 0.5) * 200 * power);
    this.frontHair.impulse((Math.random() - 0.5) * 360 * power, -220 * power + (Math.random() - 0.5) * 180 * power);
    this.sword.impulse(dirX * 180 * power, 160 * power);
  }

  /** 敵人發動攻擊前搖（武器向後蓄力擺動） */
  triggerAttackLunge(): void {
    this.body.impulse(0, 180);
    this.head.impulse(0, 120);
    this.sword.impulse(340, -180);
    this.swordSwing.impulse(-480, 0);
    this.hair.impulse((Math.random() - 0.5) * 220, -180);
    this.frontHair.impulse((Math.random() - 0.5) * 190, -150);
  }

  /** 敵人成功攻擊（我方無效攻擊 / Miss）時，武器層大幅揮舞劈砍 */
  triggerEnemySlash(): void {
    this.body.impulse(-180, 320);
    this.head.impulse(-140, 210);
    this.sword.impulse(-880, 740);
    this.swordSwing.impulse(1650, 0);
    this.hair.impulse((Math.random() - 0.5) * 360, -240);
    this.frontHair.impulse((Math.random() - 0.5) * 300, -200);
    this.chest.impulse(-140, 220);
  }

  update(dt: number): void {
    this.body.update(dt);
    this.head.update(dt);
    this.chest.update(dt);
    this.hair.update(dt);
    this.frontHair.update(dt);
    this.sword.update(dt);
    this.swordSwing.update(dt);
  }

  reset(): void {
    this.chestBroken = false;
    this.body.reset();
    this.head.reset();
    this.chest.reset();
    this.hair.reset();
    this.frontHair.reset();
    this.sword.reset();
    this.swordSwing.reset();
  }
}
