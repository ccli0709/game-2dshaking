import type { JiggleRig } from './JigglePhysics';
import type { QTETarget } from '../gameplay/QTEManager';
import type { CgPartKey, EnemyProfile } from '../storage/AssetStore';

interface FloatingText {
  x: number;
  y: number;
  vy: number;
  text: string;
  color: string;
  life: number;
  maxLife: number;
  scale: number;
}

interface SlashEffect {
  x: number;
  y: number;
  angle: number;
  life: number;
  maxLife: number;
  color: string;
}

interface Petal {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  rot: number;
}

interface ArmorShard {
  x: number;
  y: number;
  vx: number;
  vy: number;
  rot: number;
  vRot: number;
  size: number;
  life: number;
  maxLife: number;
  color: string;
}

export class StageCanvas {
  private ctx: CanvasRenderingContext2D;
  width = 360;
  height = 640;

  private hitFlash = 0;
  private screenShake = 0;
  private enemyHurtTimer = 0;
  private forceHurtPreview = false;

  // 敵人隨機左右 / 前後走位狀態
  private moveX = 0;
  private targetMoveX = 0;
  private moveDepth = 1;
  private targetMoveDepth = 1;
  private moveTimer = 0.8;
  private stepBob = 0;
  private moveTimeAcc = 0;

  private floatingTexts: FloatingText[] = [];
  private slashes: SlashEffect[] = [];
  private petals: Petal[] = [];
  private shards: ArmorShard[] = [];
  private chestBroken = false;

  private bgImage: HTMLImageElement | null = null;
  private partImages: Partial<Record<CgPartKey, HTMLImageElement>> = {};
  private activeEnemy: EnemyProfile | null = null;

  constructor(private canvas: HTMLCanvasElement) {
    const context = canvas.getContext('2d');
    if (!context) throw new Error('無法取得 Canvas 2D Context');
    this.ctx = context;
    this.initPetals();
    this.resize();
  }

  private initPetals(): void {
    for (let i = 0; i < 18; i++) {
      this.petals.push({
        x: Math.random(),
        y: Math.random(),
        vx: -0.03 - Math.random() * 0.04,
        vy: 0.05 + Math.random() * 0.06,
        size: 3 + Math.random() * 4,
        rot: Math.random() * Math.PI * 2,
      });
    }
  }

  async applyEnemy(enemy: EnemyProfile): Promise<void> {
    this.activeEnemy = enemy;
    this.bgImage = enemy.backgroundImage ? await this.loadImg(enemy.backgroundImage) : null;

    const keys: CgPartKey[] = ['backHair', 'body', 'chest', 'headNormal', 'headHurt', 'weapon'];
    const nextParts: Partial<Record<CgPartKey, HTMLImageElement>> = {};
    await Promise.all(
      keys.map(async (k) => {
        const src = enemy.cgParts[k]?.image;
        if (src) {
          nextParts[k] = await this.loadImg(src);
        }
      }),
    );
    this.partImages = nextParts;
  }

  private loadImg(src: string): Promise<HTMLImageElement> {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = (err) => reject(err);
      img.src = src;
    });
  }

  setForceHurtPreview(force: boolean): void {
    this.forceHurtPreview = force;
  }

  resize(): void {
    const rect = this.canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.width = Math.max(1, rect.width);
    this.height = Math.max(1, rect.height);
    this.canvas.width = Math.round(this.width * dpr);
    this.canvas.height = Math.round(this.height * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  triggerHitFeedback(power = 1, color = '#fde047'): void {
    this.hitFlash = Math.min(1, 0.55 * power);
    this.screenShake = Math.min(10, 5 * power);
    this.enemyHurtTimer = 0.28;
    this.slashes.push({
      x: this.width * (0.35 + Math.random() * 0.3),
      y: this.height * (0.38 + Math.random() * 0.22),
      angle: (Math.random() - 0.5) * 1.8,
      life: 0.2,
      maxLife: 0.2,
      color,
    });
  }

  setChestBroken(broken: boolean): void {
    this.chestBroken = broken;
  }

  /** 胸甲被打碎時的爆裂碎片與震動特效 */
  triggerChestBreakEffect(): void {
    this.chestBroken = true;
    this.hitFlash = 1;
    this.screenShake = 14;
    this.enemyHurtTimer = 0.9;

    const cx = this.width * 0.5 + this.moveX;
    const cy = this.height * 0.52;
    const colors = ['#ffffff', '#e2e8f0', '#fbbf24', '#f472b6'];
    for (let i = 0; i < 24; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 130 + Math.random() * 260;
      this.shards.push({
        x: cx + (Math.random() - 0.5) * 40,
        y: cy + (Math.random() - 0.5) * 30,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 90,
        rot: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 14,
        size: 6 + Math.random() * 10,
        life: 0.95,
        maxLife: 0.95,
        color: colors[i % colors.length],
      });
    }
    this.spawnFloatingText(0.5, 0.44, 'CHEST BREAK!!', '#f472b6', 1.45);
  }

  /** 敵人成功攻擊時的畫面震動與紅色劈砍軌跡 */
  triggerEnemyAttackFeedback(): void {
    this.screenShake = 9;
    this.slashes.push({
      x: this.width * 0.5,
      y: this.height * 0.52,
      angle: -0.65,
      life: 0.26,
      maxLife: 0.26,
      color: '#ef4444',
    });
  }

  /** 單字累積答對第 5 次觸發終極大招特效 */
  triggerUltimateEffect(wordEn: string, wordZh: string): void {
    this.hitFlash = 1;
    this.screenShake = 15;
    this.enemyHurtTimer = 0.85;

    const cx = this.width * 0.5;
    const cy = this.height * 0.5;
    const colors = ['#fde047', '#f59e0b', '#f472b6', '#38bdf8'];
    for (let i = 0; i < 6; i++) {
      this.slashes.push({
        x: cx + (Math.random() - 0.5) * 90,
        y: cy + (Math.random() - 0.5) * 90,
        angle: (Math.PI / 3) * i + (Math.random() - 0.5) * 0.3,
        life: 0.34,
        maxLife: 0.34,
        color: colors[i % colors.length],
      });
    }
    this.spawnFloatingText(0.5, 0.38, `⚡ ULTIMATE! ${wordEn} = ${wordZh}`, '#fde047', 1.25);
  }

  spawnSlashAt(px: number, py: number, color = '#fde047'): void {
    this.slashes.push({
      x: px,
      y: py,
      angle: (Math.random() - 0.5) * 2.2,
      life: 0.18,
      maxLife: 0.18,
      color,
    });
  }

  spawnFloatingText(nx: number, ny: number, text: string, color: string, scale = 1): void {
    this.floatingTexts.push({
      x: nx * this.width,
      y: ny * this.height,
      vy: -65,
      text,
      color,
      life: 0.65,
      maxLife: 0.65,
      scale,
    });
  }

  update(dt: number, allowRoam = false, rig?: JiggleRig): void {
    if (this.hitFlash > 0) this.hitFlash = Math.max(0, this.hitFlash - dt * 3.8);
    if (this.screenShake > 0) this.screenShake = Math.max(0, this.screenShake - dt * 28);
    if (this.enemyHurtTimer > 0) this.enemyHurtTimer = Math.max(0, this.enemyHurtTimer - dt);

    // 敵人隨機左右 + 前後走位
    this.moveTimeAcc += dt;
    if (allowRoam) {
      this.moveTimer -= dt;
      if (this.moveTimer <= 0) {
        this.moveTimer = 1.1 + Math.random() * 1.3;
        const maxSide = this.width * 0.16;
        this.targetMoveX = (Math.random() * 2 - 1) * maxSide;
        // 前後景深：0.93 (退後) ~ 1.16 (逼近前面)
        this.targetMoveDepth = 0.93 + Math.random() * 0.23;

        if (rig) {
          const dx = this.targetMoveX - this.moveX;
          rig.hair.impulse(-dx * 0.45, -35);
          rig.chest.impulse(-dx * 0.25, 25);
        }
      }
    } else {
      this.targetMoveX = 0;
      this.targetMoveDepth = 1.05;
    }

    const lerp = 1 - Math.exp(-3.4 * dt);
    const prevX = this.moveX;
    this.moveX += (this.targetMoveX - this.moveX) * lerp;
    this.moveDepth += (this.targetMoveDepth - this.moveDepth) * lerp;
    const speedRatio = Math.min(1, Math.abs(this.moveX - prevX) / Math.max(0.001, dt * 120));
    this.stepBob = Math.abs(Math.sin(this.moveTimeAcc * 8)) * speedRatio * 5;

    for (const p of this.petals) {
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.rot += dt * 1.5;
      if (p.y > 1.05) {
        p.y = -0.05;
        p.x = Math.random() * 1.2;
      }
      if (p.x < -0.05) p.x = 1.05;
    }

    this.floatingTexts = this.floatingTexts.filter((ft) => {
      ft.y += ft.vy * dt;
      ft.life -= dt;
      return ft.life > 0;
    });

    this.slashes = this.slashes.filter((s) => {
      s.life -= dt;
      return s.life > 0;
    });

    this.shards = this.shards.filter((sh) => {
      sh.vy += 420 * dt; // 重力下墜
      sh.x += sh.vx * dt;
      sh.y += sh.vy * dt;
      sh.rot += sh.vRot * dt;
      sh.life -= dt;
      return sh.life > 0;
    });
  }

  render(rig: JiggleRig, qte: QTETarget | null, isFever: boolean, timeSec: number): void {
    const ctx = this.ctx;
    const w = this.width;
    const h = this.height;

    ctx.save();
    if (this.screenShake > 0) {
      const sx = (Math.random() - 0.5) * this.screenShake;
      const sy = (Math.random() - 0.5) * this.screenShake;
      ctx.translate(sx, sy);
    }

    // 1. 背景層（有上傳則 cover 滿版，否則用預設漸層）
    if (this.bgImage) {
      this.drawCoverImage(ctx, this.bgImage, w, h);
    } else {
      const bgGrad = ctx.createLinearGradient(0, 0, 0, h);
      bgGrad.addColorStop(0, isFever ? '#3b0764' : '#2e1065');
      bgGrad.addColorStop(0.55, isFever ? '#581c87' : '#4c1d95');
      bgGrad.addColorStop(1, '#1e1b4b');
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, w, h);

      ctx.fillStyle = 'rgba(216, 180, 254, 0.16)';
      ctx.beginPath();
      ctx.arc(w * 0.18, h * 0.2, w * 0.28, 0, Math.PI * 2);
      ctx.arc(w * 0.85, h * 0.24, w * 0.24, 0, Math.PI * 2);
      ctx.fill();
    }

    // 飄落花瓣
    ctx.fillStyle = 'rgba(249, 168, 212, 0.65)';
    for (const p of this.petals) {
      ctx.save();
      ctx.translate(p.x * w, p.y * h);
      ctx.rotate(p.rot);
      ctx.beginPath();
      ctx.ellipse(0, 0, p.size, p.size * 0.55, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // 2. 分層美少女立繪（支援自訂 CG 部位貼圖 + 預設向量佔位混合）
    this.drawCharacter(ctx, w, h, rig, timeSec);

    // 3. 雙圓 QTE 目標
    if (qte && !qte.resolved) {
      this.drawQTETarget(ctx, w, h, qte);
    }

    // 4. 斬擊特效
    for (const s of this.slashes) {
      const alpha = s.life / s.maxLife;
      ctx.save();
      ctx.translate(s.x, s.y);
      ctx.rotate(s.angle);
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = s.color;
      ctx.lineWidth = 5 * alpha + 1;
      ctx.beginPath();
      ctx.moveTo(-65, 0);
      ctx.quadraticCurveTo(0, -14, 65, 0);
      ctx.stroke();
      ctx.restore();
    }

    // 5. 浮動傷害/判定文字
    for (const ft of this.floatingTexts) {
      const alpha = Math.min(1, (ft.life / ft.maxLife) * 1.4);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.font = `900 ${Math.round(18 * ft.scale)}px sans-serif`;
      ctx.textAlign = 'center';
      ctx.lineWidth = 4;
      ctx.strokeStyle = '#09060e';
      ctx.strokeText(ft.text, ft.x, ft.y);
      ctx.fillStyle = ft.color;
      ctx.fillText(ft.text, ft.x, ft.y);
      ctx.restore();
    }

    // 6. 胸甲破碎飛散碎片
    for (const sh of this.shards) {
      const alpha = Math.min(1, sh.life / sh.maxLife);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(sh.x, sh.y);
      ctx.rotate(sh.rot);
      ctx.fillStyle = sh.color;
      ctx.strokeStyle = '#1e293b';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(-sh.size, -sh.size * 0.5);
      ctx.lineTo(sh.size * 0.8, -sh.size * 0.3);
      ctx.lineTo(sh.size * 0.3, sh.size * 0.7);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    ctx.restore();
  }

  private drawCoverImage(
    ctx: CanvasRenderingContext2D,
    img: HTMLImageElement,
    w: number,
    h: number,
  ): void {
    const scale = Math.max(w / img.width, h / img.height);
    const dw = img.width * scale;
    const dh = img.height * scale;
    ctx.drawImage(img, (w - dw) / 2, (h - dh) / 2, dw, dh);
  }

  private drawCustomPart(
    ctx: CanvasRenderingContext2D,
    key: CgPartKey,
    cx: number,
    cy: number,
    baseSize: number,
    extraScaleX = 1,
    extraScaleY = 1,
    rotation = 0,
  ): boolean {
    const img = this.partImages[key];
    const cfg = this.activeEnemy?.cgParts[key];
    if (!img || !cfg) return false;

    const ratio = baseSize / Math.max(img.width, img.height);
    const drawW = img.width * ratio * cfg.scale;
    const drawH = img.height * ratio * cfg.scale;

    ctx.save();
    ctx.translate(cx + cfg.offsetX, cy + cfg.offsetY);
    if (rotation !== 0) ctx.rotate(rotation);
    ctx.scale(extraScaleX, extraScaleY);
    ctx.drawImage(img, -drawW / 2, -drawH / 2, drawW, drawH);
    ctx.restore();
    return true;
  }

  private drawCharacter(
    ctx: CanvasRenderingContext2D,
    w: number,
    h: number,
    rig: JiggleRig,
    timeSec: number,
  ): void {
    const baseX = w * 0.5 + this.moveX;
    const depthOffsetY = (this.moveDepth - 1) * h * 0.14;
    const baseY = h * 0.54 + depthOffsetY - this.stepBob;
    const breath = Math.sin(timeSec * 2.8) * 3;
    const bx = baseX + rig.body.x;
    const by = baseY + rig.body.y + breath;
    const isHurt = this.forceHurtPreview || this.enemyHurtTimer > 0;
    const partBaseSize = h * 0.72 * this.moveDepth;

    // 1. 後髮層
    if (!this.drawCustomPart(ctx, 'backHair', bx + rig.hair.x * 0.85, by + rig.hair.y * 0.85, partBaseSize)) {
      ctx.save();
      ctx.translate(bx + rig.hair.x * 0.85, by + rig.hair.y * 0.85);
      ctx.fillStyle = isHurt ? '#fef08a' : '#f3c668';
      ctx.beginPath();
      ctx.moveTo(-78, -95);
      ctx.quadraticCurveTo(-115, 20, -82, 130);
      ctx.lineTo(82, 130);
      ctx.quadraticCurveTo(115, 20, 78, -95);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    // 2. 身體層
    if (!this.drawCustomPart(ctx, 'body', bx, by, partBaseSize)) {
      ctx.save();
      ctx.translate(bx, by);
      ctx.fillStyle = '#14532d';
      ctx.beginPath();
      ctx.moveTo(-58, 70);
      ctx.lineTo(58, 70);
      ctx.lineTo(82, 155);
      ctx.lineTo(-82, 155);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = isHurt ? '#ffffff' : '#f1f5f9';
      ctx.strokeStyle = '#d97706';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.roundRect(-48, -18, 96, 94, 18);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    // 3. 頭部與表情層
    const headKey: CgPartKey = isHurt && this.partImages.headHurt ? 'headHurt' : 'headNormal';
    if (!this.drawCustomPart(ctx, headKey, bx, by, partBaseSize)) {
      ctx.save();
      ctx.translate(bx, by);
      ctx.fillStyle = '#fde6d8';
      ctx.beginPath();
      ctx.arc(0, -68, 42, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = 'rgba(244, 63, 94, 0.32)';
      ctx.beginPath();
      ctx.ellipse(-20, -58, 9, 5, 0, 0, Math.PI * 2);
      ctx.ellipse(20, -58, 9, 5, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = '#1e293b';
      ctx.lineWidth = 3;
      if (isHurt) {
        ctx.beginPath();
        ctx.moveTo(-22, -74);
        ctx.lineTo(-10, -68);
        ctx.lineTo(-22, -62);
        ctx.moveTo(22, -74);
        ctx.lineTo(10, -68);
        ctx.lineTo(22, -62);
        ctx.stroke();
      } else {
        ctx.fillStyle = '#22c55e';
        ctx.beginPath();
        ctx.ellipse(-15, -68, 7, 8, 0, 0, Math.PI * 2);
        ctx.ellipse(15, -68, 7, 8, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(-24, -81);
        ctx.lineTo(-8, -76);
        ctx.moveTo(24, -81);
        ctx.lineTo(8, -76);
        ctx.stroke();
      }

      ctx.beginPath();
      if (isHurt) {
        ctx.rect(-10, -52, 20, 6);
      } else {
        ctx.moveTo(-8, -50);
        ctx.quadraticCurveTo(0, -45, 9, -51);
      }
      ctx.stroke();

      ctx.fillStyle = '#facc15';
      ctx.beginPath();
      ctx.arc(0, -82, 44, Math.PI, 0);
      ctx.fill();
      ctx.restore();
    }

    // 4. 胸部層（獨立 chest 彈簧 + 擠壓變形；若胸甲被打碎則隱藏外甲並顯示破損內襯與紅暈）
    const stretchY = 1 + Math.max(-0.14, Math.min(0.14, rig.chest.y * 0.008));
    const stretchX = 1 / stretchY;
    if (this.chestBroken) {
      ctx.save();
      ctx.translate(bx + rig.chest.x, by + 12 + rig.chest.y);
      ctx.scale(stretchX, stretchY);
      const scale = this.moveDepth;
      ctx.scale(scale, scale);
      // 貼身內襯輪廓 + 害羞紅暈
      ctx.fillStyle = '#fde2d2';
      ctx.strokeStyle = '#3a2718';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.ellipse(-22, 0, 26, 24, 0, 0, Math.PI * 2);
      ctx.ellipse(22, 0, 26, 24, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // 簡約殘留布料 / 繃帶交叉
      ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
      ctx.fillRect(-42, -6, 84, 15);
      ctx.strokeRect(-42, -6, 84, 15);

      ctx.fillStyle = 'rgba(244, 63, 94, 0.35)';
      ctx.beginPath();
      ctx.ellipse(-22, -4, 14, 9, -0.2, 0, Math.PI * 2);
      ctx.ellipse(22, -4, 14, 9, 0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    } else if (
      !this.drawCustomPart(
        ctx,
        'chest',
        bx + rig.chest.x,
        by + rig.chest.y,
        partBaseSize,
        stretchX,
        stretchY,
      )
    ) {
      ctx.save();
      ctx.translate(bx + rig.chest.x, by + 12 + rig.chest.y);
      ctx.scale(stretchX, stretchY);
      ctx.fillStyle = isHurt ? '#ffffff' : '#f8fafc';
      ctx.strokeStyle = '#ca8a04';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.ellipse(-20, 0, 24, 22, 0, 0, Math.PI * 2);
      ctx.ellipse(20, 0, 24, 22, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    // 5. 武器層
    const weaponRot = rig.sword.x * 0.005 + rig.swordSwing.x * 0.016;
    if (
      !this.drawCustomPart(
        ctx,
        'weapon',
        bx + rig.sword.x,
        by + rig.sword.y,
        partBaseSize,
        1,
        1,
        weaponRot,
      )
    ) {
      ctx.save();
      ctx.translate(bx + 54 + rig.sword.x, by + 35 + rig.sword.y);
      ctx.rotate(-0.45 + weaponRot);
      ctx.fillStyle = '#e2e8f0';
      ctx.strokeStyle = '#64748b';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-8, 0);
      ctx.lineTo(0, -135);
      ctx.lineTo(8, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#eab308';
      ctx.fillRect(-18, -4, 36, 9);
      ctx.restore();
    }

    // 受擊閃白覆蓋
    if (this.hitFlash > 0) {
      ctx.save();
      ctx.globalAlpha = this.hitFlash * 0.35;
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, w, h);
      ctx.restore();
    }
  }

  private drawQTETarget(ctx: CanvasRenderingContext2D, w: number, h: number, qte: QTETarget): void {
    const inPreview = qte.elapsed < qte.previewDuration;
    const isNearPerfect = !inPreview && Math.abs(qte.currentRadius - qte.innerRadius) <= 7;
    const isInside = !inPreview && qte.currentRadius < qte.innerRadius - 6;

    // 1. 畫面中央上方題目卡
    const cardW = Math.min(w - 28, 300);
    const cardH = qte.question.isUltimateChance ? 78 : 66;
    const cardX = (w - cardW) * 0.5;
    const cardY = h * 0.34;

    ctx.save();
    ctx.fillStyle = qte.question.isUltimateChance
      ? 'rgba(42, 20, 8, 0.88)'
      : 'rgba(15, 10, 30, 0.84)';
    ctx.strokeStyle = qte.question.isUltimateChance ? '#facc15' : '#8b5cf6';
    ctx.lineWidth = qte.question.isUltimateChance ? 2.5 : 1.8;
    ctx.beginPath();
    ctx.roundRect(cardX, cardY, cardW, cardH, 14);
    ctx.fill();
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    if (qte.question.isUltimateChance) {
      ctx.fillStyle = '#fde047';
      ctx.font = '800 11px "Noto Sans TC", sans-serif';
      ctx.fillText('⚡ 第 5 次答對發動大招！', w * 0.5, cardY + 13);
    }

    const wordLen = qte.question.promptText.length;
    const promptFontSize = wordLen > 14 ? 17 : wordLen > 9 ? 20 : 23;
    ctx.fillStyle = '#ffffff';
    ctx.font = `900 ${promptFontSize}px "Noto Sans TC", sans-serif`;
    ctx.fillText(
      qte.question.promptText,
      w * 0.5,
      cardY + (qte.question.isUltimateChance ? 36 : 26),
      cardW - 20,
    );

    ctx.fillStyle = '#cbd5e1';
    ctx.font = '600 11px "Noto Sans TC", sans-serif';
    ctx.fillText(
      qte.question.promptSub,
      w * 0.5,
      cardY + (qte.question.isUltimateChance ? 58 : 48),
      cardW - 20,
    );

    // 預讀 / 收縮進度條
    const barW = cardW - 24;
    const barX = cardX + 12;
    const barY = cardY + cardH - 8;
    ctx.fillStyle = 'rgba(255, 255, 255, 0.14)';
    ctx.fillRect(barX, barY, barW, 3);
    if (inPreview) {
      const p = 1 - Math.min(1, qte.elapsed / qte.previewDuration);
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(barX, barY, barW * p, 3);
    } else {
      const p = 1 - Math.min(1, (qte.elapsed - qte.previewDuration) / qte.shrinkDuration);
      ctx.fillStyle = isNearPerfect ? '#4ade80' : isInside ? '#f97316' : '#facc15';
      ctx.fillRect(barX, barY, barW * p, 3);
    }
    ctx.restore();

    // 2. 繪製 3 個答案選項圓環
    for (const choice of qte.choices) {
      const cx = choice.nx * w;
      const cy = choice.ny * h;

      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, qte.innerRadius, 0, Math.PI * 2);
      ctx.fillStyle = isInside ? 'rgba(69, 10, 10, 0.84)' : 'rgba(15, 23, 42, 0.84)';
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = qte.question.isUltimateChance
        ? '#facc15'
        : qte.isSpecial
          ? '#fde047'
          : '#e2e8f0';
      ctx.stroke();

      // 收縮外環
      ctx.beginPath();
      ctx.arc(cx, cy, Math.max(1, qte.currentRadius), 0, Math.PI * 2);
      if (inPreview) {
        ctx.setLineDash([6, 4]);
        ctx.lineWidth = 2.5;
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.72)';
      } else {
        ctx.lineWidth = isNearPerfect ? 4.5 : 3.2;
        if (isNearPerfect) {
          ctx.strokeStyle = '#4ade80';
        } else if (isInside) {
          ctx.strokeStyle = '#f97316';
        } else {
          ctx.strokeStyle = qte.question.isUltimateChance ? '#fde047' : '#38bdf8';
        }
      }
      ctx.stroke();
      ctx.setLineDash([]);

      // 選項文字置中（自動微調字級與兩行換行）
      this.drawChoiceLabel(ctx, choice.label, cx, cy, qte.innerRadius * 1.82);
      ctx.restore();
    }
  }

  private drawChoiceLabel(
    ctx: CanvasRenderingContext2D,
    text: string,
    cx: number,
    cy: number,
    maxWidth: number,
  ): void {
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    const len = text.length;
    const fontSize = len > 11 ? 16 : len > 7 ? 17.5 : 19.5;
    ctx.font = `700 ${fontSize}px "Noto Sans TC", sans-serif`;

    if (ctx.measureText(text).width <= maxWidth || len <= 5) {
      ctx.fillText(text, cx, cy, maxWidth);
      return;
    }

    // 過長時嘗試拆成兩行
    const mid = Math.ceil(len / 2);
    const spaceIdx = text.indexOf(' ');
    const splitAt = spaceIdx > 1 && spaceIdx < len - 1 ? spaceIdx : mid;
    const line1 = text.slice(0, splitAt).trim();
    const line2 = text.slice(splitAt).trim();
    ctx.fillText(line1, cx, cy - 10.5, maxWidth);
    ctx.fillText(line2, cx, cy + 10.5, maxWidth);
  }
}
