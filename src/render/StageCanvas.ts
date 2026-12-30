import type { JiggleRig } from './JigglePhysics';
import type { QTETarget } from '../gameplay/QTEManager';
import { POSE_ORDER, type CgPartKey, type DeformZone, type EnemyProfile, type PoseKey } from '../storage/AssetStore';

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
  private showChestZonePreview = false;

  private bgImage: HTMLImageElement | null = null;
  private partImages: Partial<Record<CgPartKey, HTMLImageElement>> = {};
  private poseBitmaps: Partial<Record<PoseKey, HTMLCanvasElement>> = {};
  private activeEnemy: EnemyProfile | null = null;
  private activeActionPose: PoseKey = 'idle';
  private hurtPose: PoseKey = 'hurtMiddle';
  private poseActionTimer = 0;
  private isCleared = false;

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

    const keys: CgPartKey[] = [
      'backHair',
      'body',
      'bodyInner',
      'chest',
      'headNormal',
      'headHurt',
      'frontHair',
      'weapon',
    ];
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

    // 若有設定 5x4 合併立繪，預先切為 20 張離屏位圖快取
    const nextPoses: Partial<Record<PoseKey, HTMLCanvasElement>> = {};
    if (enemy.poseSheet?.image) {
      const sheetImg = await this.loadImg(enemy.poseSheet.image);
      const cols = 5;
      const rows = 4;
      const cellW = Math.floor(sheetImg.width / cols);
      const cellH = Math.floor(sheetImg.height / rows);
      POSE_ORDER.forEach((pose, idx) => {
        const col = idx % cols;
        const row = Math.floor(idx / cols);
        if (row >= rows || cellW <= 0 || cellH <= 0) return;
        const c = document.createElement('canvas');
        c.width = cellW;
        c.height = cellH;
        const cctx = c.getContext('2d');
        if (cctx) {
          cctx.imageSmoothingEnabled = true;
          cctx.imageSmoothingQuality = 'high';
          cctx.drawImage(sheetImg, col * cellW, row * cellH, cellW, cellH, 0, 0, cellW, cellH);
          const corner = cctx.getImageData(0, 0, 1, 1).data;
          if (corner[3] > 200 && corner[1] > 150 && corner[1] > corner[0] * 1.35 && corner[1] > corner[2] * 1.35) {
            const imgData = cctx.getImageData(0, 0, cellW, cellH);
            const d = imgData.data;
            for (let i = 0; i < d.length; i += 4) {
              if (d[i + 1] > 150 && d[i + 1] > d[i] * 1.35 && d[i + 1] > d[i + 2] * 1.35) {
                d[i + 3] = 0;
              }
            }
            cctx.putImageData(imgData, 0, 0);
          }
          nextPoses[pose] = c;
        }
      });
      nextPoses.attackWindup = nextPoses.attackWindup ?? nextPoses.attackTop;
      nextPoses.hurt = nextPoses.hurt ?? nextPoses.hurtMiddle;
    }
    this.poseBitmaps = nextPoses;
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

  setPoseAction(pose: PoseKey, durationSec = 0): void {
    this.activeActionPose = pose;
    this.poseActionTimer = durationSec;
  }

  setCleared(cleared: boolean): void {
    this.isCleared = cleared;
  }

  resize(): void {
    const rect = this.canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.width = Math.max(1, rect.width);
    this.height = Math.max(1, rect.height);
    this.canvas.width = Math.round(this.width * dpr);
    this.canvas.height = Math.round(this.height * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    this.ctx.imageSmoothingEnabled = true;
    this.ctx.imageSmoothingQuality = 'high';
  }

  triggerHitFeedback(power = 1, color = '#fde047', hitNormY?: number): void {
    this.hitFlash = Math.min(1, 0.55 * power);
    this.screenShake = Math.min(10, 5 * power);
    this.enemyHurtTimer = 0.28;
    if (hitNormY !== undefined) {
      if (hitNormY < 0.42) {
        this.hurtPose = 'hurtTop';
      } else if (hitNormY < 0.68) {
        this.hurtPose = 'hurtMiddle';
      } else {
        this.hurtPose = 'hurtBottom';
      }
    }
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

  setShowChestZonePreview(show: boolean): void {
    this.showChestZonePreview = show;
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

  /** 敵人成功攻擊時的畫面震動與紅色劈砍軌跡（隨機三種攻擊立繪） */
  triggerEnemyAttackFeedback(): void {
    this.screenShake = 9;
    const attackPoses: PoseKey[] = ['attackTop', 'attackMiddle', 'attackBottom'];
    const picked = attackPoses[Math.floor(Math.random() * attackPoses.length)];
    this.setPoseAction(picked, 0.35);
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
    if (this.poseActionTimer > 0) {
      this.poseActionTimer = Math.max(0, this.poseActionTimer - dt);
      if (this.poseActionTimer === 0) this.activeActionPose = 'idle';
    }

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
    pivotNormX = 0,
    pivotNormY = 0,
  ): boolean {
    const img = this.partImages[key];
    const cfg = this.activeEnemy?.cgParts[key];
    if (!img || !cfg) return false;

    const ratio = baseSize / Math.max(img.width, img.height);
    const drawW = img.width * ratio * cfg.scale;
    const drawH = img.height * ratio * cfg.scale;
    const px = pivotNormX * drawW;
    const py = pivotNormY * drawH;

    ctx.save();
    ctx.translate(cx + cfg.offsetX + px, cy + cfg.offsetY + py);
    if (rotation !== 0) ctx.rotate(rotation);
    ctx.scale(extraScaleX, extraScaleY);
    ctx.drawImage(img, -drawW / 2 - px, -drawH / 2 - py, drawW, drawH);
    ctx.restore();
    return true;
  }

  private resolveActivePose(isHurt: boolean): PoseKey {
    let base: PoseKey = 'idle';
    if (this.isCleared) {
      base = 'clear';
    } else if (isHurt) {
      base = this.hurtPose;
    } else if (this.poseActionTimer > 0 && this.activeActionPose !== 'idle') {
      base = this.activeActionPose;
    } else if (this.chestBroken) {
      return this.poseBitmaps.idle_broken ? 'idle_broken' : 'chestBreak';
    }

    if (this.chestBroken) {
      const brokenMap: Partial<Record<PoseKey, PoseKey>> = {
        idle: 'idle_broken',
        attackWindup: 'attackTop_broken',
        attackTop: 'attackTop_broken',
        attackMiddle: 'attackMiddle_broken',
        attackBottom: 'attackBottom_broken',
        attackSlash: 'attackSlash_broken',
        hurt: 'hurtMiddle_broken',
        hurtTop: 'hurtTop_broken',
        hurtMiddle: 'hurtMiddle_broken',
        hurtBottom: 'hurtBottom_broken',
        clear: 'clear_broken',
      };
      const brokenKey = brokenMap[base];
      if (brokenKey && this.poseBitmaps[brokenKey]) {
        return brokenKey;
      }
    }
    return base;
  }

  private gaussianWeight(u: number, v: number, z: DeformZone): number {
    const dx = (u - z.cx) / Math.max(0.01, z.rx);
    const dy = (v - z.cy) / Math.max(0.01, z.ry);
    return Math.exp(-0.5 * (dx * dx + dy * dy));
  }

  private drawTexturedTriangle(
    ctx: CanvasRenderingContext2D,
    img: HTMLCanvasElement,
    sx0: number,
    sy0: number,
    sx1: number,
    sy1: number,
    sx2: number,
    sy2: number,
    dx0: number,
    dy0: number,
    dx1: number,
    dy1: number,
    dx2: number,
    dy2: number,
  ): void {
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(dx0, dy0);
    ctx.lineTo(dx1, dy1);
    ctx.lineTo(dx2, dy2);
    ctx.closePath();
    ctx.clip();

    const denom = sx0 * (sy1 - sy2) - sy0 * (sx1 - sx2) + (sx1 * sy2 - sx2 * sy1);
    if (Math.abs(denom) < 1e-5) {
      ctx.restore();
      return;
    }
    const a = (dx0 * (sy1 - sy2) - sy0 * (dx1 - dx2) + (dx1 * sy2 - dx2 * sy1)) / denom;
    const b = (dy0 * (sy1 - sy2) - sy0 * (dy1 - dy2) + (dy1 * sy2 - dy2 * sy1)) / denom;
    const c = (sx0 * (dx1 - dx2) - dx0 * (sx1 - sx2) + (sx1 * dx2 - sx2 * dx1)) / denom;
    const d = (sx0 * (dy1 - dy2) - dy0 * (sx1 - sx2) + (sx1 * dy2 - sx2 * dy1)) / denom;
    const e =
      (sx0 * (sy1 * dx2 - sy2 * dx1) - sy0 * (sx1 * dx2 - sx2 * dx1) + dx0 * (sx1 * sy2 - sx2 * sy1)) /
      denom;
    const f =
      (sx0 * (sy1 * dy2 - sy2 * dy1) - sy0 * (sx1 * dy2 - sx2 * dy1) + dy0 * (sx1 * sy2 - sx2 * sy1)) /
      denom;

    ctx.transform(a, b, c, d, e, f);
    ctx.drawImage(img, 0, 0);
    ctx.restore();
  }

  private drawPoseMesh(
    ctx: CanvasRenderingContext2D,
    bx: number,
    by: number,
    baseSize: number,
    rig: JiggleRig,
    timeSec: number,
    isHurt: boolean,
  ): boolean {
    const cfg = this.activeEnemy?.poseSheet;
    if (!cfg) return false;
    const pose = this.resolveActivePose(isHurt);
    const img = this.poseBitmaps[pose] ?? this.poseBitmaps.idle;
    if (!img) return false;

    const cols = 8;
    const rows = 10;
    const cellAspect = img.height > 0 ? img.width / img.height : 800 / 1024;
    const isAttackPose = pose.startsWith('attack');
    const isHurtPose = pose.startsWith('hurt');
    const poseScale = isAttackPose ? 1.3 : isHurtPose ? 1 / 1.1 : 1;
    const drawH = baseSize * cfg.scale * poseScale;
    const drawW = drawH * cellAspect;
    const depthAnchorY = isAttackPose ? drawH * 0.06 : isHurtPose ? -drawH * 0.04 : 0;
    const ox = bx + cfg.offsetX - drawW * 0.5;
    const maxBottomY = this.height * 0.92;
    const rawOy = by + cfg.offsetY - drawH * 0.5 + depthAnchorY;
    const oy = Math.min(rawOy, maxBottomY - drawH * 0.95);
    const breath = Math.sin(timeSec * 2.8) * 3;
    const z = cfg.deformZones;

    const pts: { sx: number; sy: number; dx: number; dy: number }[][] = [];
    for (let r = 0; r <= rows; r++) {
      const v = r / rows;
      const rowPts: { sx: number; sy: number; dx: number; dy: number }[] = [];
      for (let c = 0; c <= cols; c++) {
        const u = c / cols;
        const wChest = this.gaussianWeight(u, v, z.chest);
        const wHair = this.gaussianWeight(u, v, z.hairL) + this.gaussianWeight(u, v, z.hairR);
        const wSkirt = this.gaussianWeight(u, v, z.skirt);

        const chestDx = wChest * rig.chest.x * 0.55;
        const chestDy = wChest * (rig.chest.y * 0.75 + breath * 0.8);
        const squeezeX = wChest * (u - z.chest.cx) * (-rig.chest.y * 0.03);

        const hairDx = wHair * (rig.hair.x * 0.55 + Math.sin(timeSec * 3 + v * 4) * 2.2);
        const hairDy = wHair * rig.hair.y * 0.32;
        const skirtDx = wSkirt * rig.body.x * 0.4;

        rowPts.push({
          sx: u * img.width,
          sy: v * img.height,
          dx: ox + u * drawW + chestDx + squeezeX + hairDx + skirtDx,
          dy: oy + v * drawH + chestDy + hairDy,
        });
      }
      pts.push(rowPts);
    }

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const p00 = pts[r][c];
        const p10 = pts[r][c + 1];
        const p01 = pts[r + 1][c];
        const p11 = pts[r + 1][c + 1];
        this.drawTexturedTriangle(
          ctx,
          img,
          p00.sx,
          p00.sy,
          p10.sx,
          p10.sy,
          p01.sx,
          p01.sy,
          p00.dx,
          p00.dy,
          p10.dx,
          p10.dy,
          p01.dx,
          p01.dy,
        );
        this.drawTexturedTriangle(
          ctx,
          img,
          p10.sx,
          p10.sy,
          p11.sx,
          p11.sy,
          p01.sx,
          p01.sy,
          p10.dx,
          p10.dy,
          p11.dx,
          p11.dy,
          p01.dx,
          p01.dy,
        );
      }
    }

    if (this.showChestZonePreview) {
      this.drawChestZoneOverlay(
        ctx,
        ox + z.chest.cx * drawW + rig.chest.x * 0.55,
        oy + z.chest.cy * drawH + rig.chest.y * 0.75 + breath * 0.8,
        z.chest.rx * drawW,
        z.chest.ry * drawH,
        z.chest.cy,
      );
    }

    return true;
  }

  private drawChestZoneOverlay(
    ctx: CanvasRenderingContext2D,
    zcx: number,
    zcy: number,
    zrx: number,
    zry: number,
    chestY: number,
  ): void {
    ctx.save();
    ctx.fillStyle = 'rgba(244, 114, 182, 0.22)';
    ctx.strokeStyle = '#f472b6';
    ctx.lineWidth = 2;
    ctx.setLineDash([6, 4]);
    ctx.beginPath();
    ctx.ellipse(zcx, zcy, zrx, zry, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.setLineDash([]);
    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(zcx - zrx - 10, zcy);
    ctx.lineTo(zcx + zrx + 10, zcy);
    ctx.moveTo(zcx, zcy - zry - 6);
    ctx.lineTo(zcx, zcy + zry + 6);
    ctx.stroke();

    ctx.fillStyle = '#fde047';
    ctx.beginPath();
    ctx.arc(zcx, zcy, 4, 0, Math.PI * 2);
    ctx.fill();

    ctx.font = 'bold 12px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#0f172a';
    ctx.fillText(`胸部熱區 Y=${chestY.toFixed(2)}`, zcx + 1, zcy - zry - 9);
    ctx.fillStyle = '#fde047';
    ctx.fillText(`胸部熱區 Y=${chestY.toFixed(2)}`, zcx, zcy - zry - 10);
    ctx.restore();
  }

  private drawCharacter(
    ctx: CanvasRenderingContext2D,
    w: number,
    h: number,
    rig: JiggleRig,
    timeSec: number,
  ): void {
    const baseX = w * 0.5 + this.moveX;
    const depthOffsetY = (this.moveDepth - 1) * h * 0.1;
    const baseY = h * 0.56 + depthOffsetY - this.stepBob;
    const breath = Math.sin(timeSec * 2.8) * 3;
    const bx = baseX + rig.body.x;
    const by = baseY + rig.body.y + breath;
    const isHurt = this.forceHurtPreview || this.enemyHurtTimer > 0;
    const partBaseSize = h * 0.72 * this.moveDepth;

    // 若已匯入單張 3x2 立繪表，優先以局部網格變形渲染
    if (this.drawPoseMesh(ctx, bx, by, partBaseSize, rig, timeSec, isHurt)) {
      return;
    }

    const headX = bx + rig.head.x;
    const headY = by + rig.head.y;
    const headRot = rig.head.x * 0.0018;

    // 1. 後髮層（緊跟臉部 + 合理幅度的獨立彈性擺動）
    const backHairX = bx + rig.head.x * 0.94 + rig.hair.x * 0.58;
    const backHairY = by + rig.head.y * 0.94 + rig.hair.y * 0.58;
    const backHairRot = headRot * 0.9 + rig.hair.x * 0.0032;
    if (!this.drawCustomPart(ctx, 'backHair', backHairX, backHairY, partBaseSize, 1, 1, backHairRot)) {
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

    const stretchY = 1 + Math.max(-0.14, Math.min(0.14, rig.chest.y * 0.008));
    const stretchX = 1 / stretchY;

    // 2. 身體 / 內衣層（緊貼軀幹並隨 chest 彈簧微幅彈性伸縮）
    this.drawCustomPart(
      ctx,
      'bodyInner',
      bx + rig.chest.x * 0.35,
      by + rig.chest.y * 0.35,
      partBaseSize,
      1 + (stretchX - 1) * 0.45,
      1 + (stretchY - 1) * 0.45,
    );

    // 3. 身體 / 鎧甲層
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

    // 3. 頭部與表情層（受擊隨機方向晃動）
    const headKey: CgPartKey = isHurt && this.partImages.headHurt ? 'headHurt' : 'headNormal';
    if (!this.drawCustomPart(ctx, headKey, headX, headY, partBaseSize, 1, 1, headRot)) {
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

    // 5. 前髮層（緊跟臉部 + 合理幅度的瀏海彈性擺動）
    const frontHairRot = headRot + rig.frontHair.x * 0.0032;
    this.drawCustomPart(
      ctx,
      'frontHair',
      bx + rig.head.x * 0.96 + rig.frontHair.x * 0.48,
      by + rig.head.y * 0.96 + rig.frontHair.y * 0.48,
      partBaseSize,
      1,
      1,
      frontHairRot,
    );

    // 6. 胸部 / 胸甲層（位於最上層胸甲，獨立 chest 彈簧 + 擠壓變形；破甲後隱藏）
    if (
      !this.chestBroken &&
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

    // 7. 武器層（左側持握，以手肘 (-0.175, +0.10) 為支點順時針大幅度擺動）
    const weaponRot = rig.sword.x * 0.006 + rig.swordSwing.x * 0.024;
    if (
      !this.drawCustomPart(
        ctx,
        'weapon',
        bx + rig.sword.x * 0.35,
        by + rig.sword.y * 0.35,
        partBaseSize,
        1,
        1,
        weaponRot,
        -0.175,
        0.1,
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

    if (this.showChestZonePreview) {
      const chestZone = this.activeEnemy?.poseSheet?.deformZones.chest ?? {
        cx: 0.5,
        cy: 0.52,
        rx: 0.14,
        ry: 0.09,
      };
      this.drawChestZoneOverlay(
        ctx,
        bx + (chestZone.cx - 0.5) * partBaseSize + rig.chest.x,
        by - partBaseSize * 0.5 + chestZone.cy * partBaseSize + rig.chest.y,
        chestZone.rx * partBaseSize,
        chestZone.ry * partBaseSize,
        chestZone.cy,
      );
    }
  }

  private drawQTETarget(ctx: CanvasRenderingContext2D, w: number, h: number, qte: QTETarget): void {
    const inPreview = qte.elapsed < qte.previewDuration;
    const isNearPerfect = !inPreview && Math.abs(qte.currentRadius - qte.innerRadius) <= 7;
    const isInside = !inPreview && qte.currentRadius < qte.innerRadius - 6;

    // 繪製 3 個答案選項圓環（題目改由上方對話框顯示）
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
