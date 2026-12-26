import './style.css';
import { AudioManager } from './core/AudioManager';
import { StateMachine, type JudgeResult } from './core/StateMachine';
import { QTEManager } from './gameplay/QTEManager';
import { FeverManager } from './gameplay/FeverManager';
import { BuffManager } from './gameplay/BuffManager';
import { JiggleRig } from './render/JigglePhysics';
import { StageCanvas } from './render/StageCanvas';
import { HudController } from './ui/HudController';
import {
  createDefaultConfig,
  getActiveEnemy,
  loadGameConfig,
  subscribeConfigUpdates,
  type EnemyProfile,
  type GameConfig,
} from './storage/AssetStore';

function pickRandom(list: string[], fallback = '……'): string {
  if (!list || list.length === 0) return fallback;
  return list[Math.floor(Math.random() * list.length)];
}

function vibrate(ms: number): void {
  if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
    try {
      navigator.vibrate(ms);
    } catch {
      // ignore unsupported
    }
  }
}

class GameApp {
  private audio = new AudioManager();
  private state = new StateMachine();
  private qte = new QTEManager();
  private fever = new FeverManager();
  private buffs = new BuffManager();
  private rig = new JiggleRig();
  private stage: StageCanvas;
  private hud = new HudController();

  private config: GameConfig = createDefaultConfig();
  private enemy: EnemyProfile = getActiveEnemy(this.config);
  private enemyHp = this.enemy.maxHpPerShield;
  private shieldsLeft = this.enemy.maxShields;
  private totalScore = 0;

  private lastTimeMs = 0;
  private elapsedSec = 0;
  private nextSpawnDelay = 0;
  private paused = false;

  private startModal = document.getElementById('start-modal') as HTMLElement;
  private canvasEl = document.getElementById('stage-canvas') as HTMLCanvasElement;

  constructor() {
    this.stage = new StageCanvas(this.canvasEl);
    this.bindEvents();
    void this.loadAndApplyConfig(true);
    subscribeConfigUpdates(() => {
      void this.loadAndApplyConfig(true);
    });
    requestAnimationFrame((t) => this.loop(t));
  }

  private async loadAndApplyConfig(resetHp: boolean): Promise<void> {
    this.config = await loadGameConfig();
    this.enemy = getActiveEnemy(this.config);
    await this.stage.applyEnemy(this.enemy);
    this.hud.setEnemyProfile(this.enemy.name, this.enemy.maxShields);

    if (resetHp) {
      this.enemyHp = this.enemy.maxHpPerShield;
      this.shieldsLeft = this.enemy.maxShields;
    } else {
      this.enemyHp = Math.min(this.enemyHp, this.enemy.maxHpPerShield);
      this.shieldsLeft = Math.min(this.shieldsLeft, this.enemy.maxShields);
    }

    this.hud.updateHp(this.enemyHp, this.enemy.maxHpPerShield, this.shieldsLeft);
    this.hud.updateRounds(this.qte.results, this.qte.roundIndex);
    this.hud.updateBuffs(this.buffs);
    this.hud.setDialogue(pickRandom(this.enemy.dialogues.idle));
  }

  private bindEvents(): void {
    window.addEventListener('resize', () => this.stage.resize());

    document.addEventListener('visibilitychange', () => {
      this.paused = document.hidden;
      if (!document.hidden) {
        this.lastTimeMs = performance.now();
      }
    });

    const btnStart = document.getElementById('btn-start') as HTMLButtonElement;
    btnStart.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      this.audio.unlock();
      this.startModal.classList.add('hidden');
      this.startGuardPhase();
    });

    this.canvasEl.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      const rect = this.canvasEl.getBoundingClientRect();
      const px = e.clientX - rect.left;
      const py = e.clientY - rect.top;

      if (this.state.phase === 'GUARD_PHASE') {
        const res = this.qte.handleTap(
          px,
          py,
          this.stage.width,
          this.stage.height,
          this.buffs.getDamageMultiplier(),
        );
        if (res) {
          this.onJudgeResolved(res);
        }
      } else if (this.state.phase === 'FEVER_TIME') {
        const dmg = this.fever.tap(performance.now(), this.buffs.getDamageMultiplier());
        if (dmg > 0) {
          this.applyDamage(dmg);
          this.rig.triggerHit(0.75);
          this.stage.triggerHitFeedback(0.65, '#facc15');
          this.stage.spawnSlashAt(px, py, '#fde047');
          this.stage.spawnFloatingText(
            px / this.stage.width,
            py / this.stage.height,
            `-${dmg}`,
            '#fde047',
            1.1,
          );
          this.audio.playFeverTap(this.fever.combo);
          vibrate(8);
          if (this.fever.combo % 7 === 0) {
            this.hud.setDialogue(pickRandom(this.enemy.dialogues.fever));
          }
          this.hud.showFever(true, this.fever.timeLeft, this.fever.combo);
        }
      }
    });

    document.getElementById('btn-buff-2x')?.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      this.buffs.activate2x();
      this.hud.updateBuffs(this.buffs);
    });
    document.getElementById('btn-buff-auto')?.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      this.buffs.activateAutoGuard();
      this.hud.updateBuffs(this.buffs);
    });
    document.getElementById('btn-buff-10x')?.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      this.buffs.activate10x();
      this.hud.updateBuffs(this.buffs);
    });

    document.getElementById('btn-open-admin')?.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      window.open('/admin.html', '_blank');
    });

    document.getElementById('btn-fullscreen')?.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      if (!document.fullscreenElement) {
        void document.documentElement.requestFullscreen?.();
      } else {
        void document.exitFullscreen?.();
      }
    });

    document.getElementById('nav-stats')?.addEventListener('pointerdown', () => {
      this.hud.setDialogue(
        `[${this.enemy.name}] 累計總傷害：${this.totalScore.toLocaleString()}！`,
      );
    });
    document.getElementById('nav-reset')?.addEventListener('pointerdown', () => {
      this.resetGame();
    });
    const navSound = document.getElementById('nav-sound') as HTMLButtonElement;
    navSound.addEventListener('pointerdown', () => {
      const muted = this.audio.toggleMute();
      navSound.textContent = muted ? '🔇 靜音' : '🔊 音效';
    });
  }

  private resetGame(): void {
    this.enemyHp = this.enemy.maxHpPerShield;
    this.shieldsLeft = this.enemy.maxShields;
    this.totalScore = 0;
    this.buffs.reset();
    this.rig.reset();
    this.stage.setChestBroken(false);
    this.hud.updateHp(this.enemyHp, this.enemy.maxHpPerShield, this.shieldsLeft);
    this.hud.updateBuffs(this.buffs);
    this.hud.showFever(false);
    this.startGuardPhase();
  }

  private startGuardPhase(): void {
    this.state.setPhase('GUARD_PHASE');
    this.qte.resetRound();
    this.hud.showFever(false);
    this.hud.updateRounds(this.qte.results, 0);
    this.hud.setDialogue(pickRandom(this.enemy.dialogues.idle));
    this.spawnNextQTE();
  }

  private spawnNextQTE(): void {
    if (this.qte.isRoundComplete()) {
      this.finishGuardPhase();
      return;
    }
    this.rig.triggerAttackLunge();
    const speedFactor = Math.max(0.75, 1.18 - (this.enemy.maxShields - this.shieldsLeft) * 0.12);
    this.qte.spawnNext(speedFactor);
    this.hud.updateRounds(this.qte.results, this.qte.roundIndex);
  }

  private onJudgeResolved(res: JudgeResult): void {
    const t = this.qte.activeTarget;
    const nx = t ? t.nx : 0.5;
    const ny = t ? t.ny : 0.5;

    if (res.grade === 'perfect') {
      this.audio.playPerfect();
      this.rig.triggerHit(1.2);
      this.stage.triggerHitFeedback(1.1, '#4ade80');
      this.stage.spawnFloatingText(nx, ny, `PERFECT! -${res.counterDamage}`, '#4ade80', 1.2);
      this.hud.setDialogue(pickRandom(this.enemy.dialogues.perfect));
      vibrate(18);
    } else if (res.grade === 'good') {
      this.audio.playHit(res.effectRatio);
      this.rig.triggerHit(0.8);
      this.stage.triggerHitFeedback(0.75, '#38bdf8');
      this.stage.spawnFloatingText(
        nx,
        ny,
        `GOOD ${Math.round(res.effectRatio * 100)}% -${res.counterDamage}`,
        '#38bdf8',
        1.0,
      );
      this.hud.setDialogue(pickRandom(this.enemy.dialogues.late));
    } else if (res.grade === 'late') {
      this.audio.playHit(res.effectRatio);
      this.rig.triggerHit(0.6);
      this.stage.triggerHitFeedback(0.55, '#fb923c');
      this.stage.spawnFloatingText(
        nx,
        ny,
        `INSIDE ${Math.round(res.effectRatio * 100)}% +1s`,
        '#fb923c',
        0.95,
      );
      this.hud.setDialogue(pickRandom(this.enemy.dialogues.late));
    } else {
      this.audio.playMiss();
      this.rig.triggerEnemySlash();
      this.stage.triggerEnemyAttackFeedback();
      this.stage.spawnFloatingText(nx, ny, 'MISS!', '#ef4444', 1.15);
      this.hud.setDialogue(pickRandom(this.enemy.dialogues.miss));
      vibrate(25);
    }

    if (res.counterDamage > 0) {
      this.applyDamage(res.counterDamage);
    }

    this.hud.updateRounds(this.qte.results, Math.min(9, this.qte.roundIndex));
    this.nextSpawnDelay = 0.28;
  }

  private finishGuardPhase(): void {
    const feverSec = this.qte.accumulatedFeverSeconds;
    const allValid = this.qte.results.every((r) => r !== null && r !== 'miss');
    const allPerfect = this.qte.results.every((r) => r === 'perfect');

    if (allValid && !this.rig.chestBroken) {
      const breakChance = allPerfect ? 0.85 : 0.55;
      if (Math.random() < breakChance) {
        this.rig.chestBroken = true;
        this.rig.triggerHit(1.5);
        this.stage.triggerChestBreakEffect();
        this.audio.playPerfect();
        vibrate(40);
      }
    }

    if (feverSec > 0 && this.state.phase !== 'STAGE_CLEAR') {
      this.state.setPhase('FEVER_TIME');
      this.fever.start(feverSec);
      this.audio.playFeverStart();
      this.hud.showFever(true, this.fever.timeLeft, 0);
      this.hud.setDialogue(
        this.rig.chestBroken
          ? '呀啊——！！胸、胸甲居然被打碎了…不許一直盯著看！！'
          : pickRandom(this.enemy.dialogues.fever),
      );
    } else {
      this.hud.setDialogue('10 次攻擊全數失誤…直接進入下一輪！');
      this.nextSpawnDelay = 0.9;
    }
  }

  private applyDamage(dmg: number): void {
    this.totalScore += dmg;
    this.enemyHp -= dmg;
    if (this.enemyHp <= 0) {
      this.shieldsLeft -= 1;
      if (this.shieldsLeft <= 0) {
        this.enemyHp = 0;
        this.state.setPhase('STAGE_CLEAR');
        this.hud.showFever(false);
        this.hud.setDialogue(pickRandom(this.enemy.dialogues.clear));
        this.stage.spawnFloatingText(0.5, 0.42, 'STAGE CLEAR!', '#fde047', 1.5);
        // 擊敗後自動切換下一位敵人繼續挑戰
        setTimeout(() => {
          const idx = this.config.enemies.findIndex((e) => e.id === this.enemy.id);
          const next = this.config.enemies[(idx + 1) % this.config.enemies.length];
          this.config.activeEnemyId = next.id;
          this.enemy = next;
          void this.stage.applyEnemy(next).then(() => {
            this.hud.setEnemyProfile(next.name, next.maxShields);
            this.resetGame();
          });
        }, 2600);
      } else {
        this.enemyHp = this.enemy.maxHpPerShield;
        this.stage.spawnFloatingText(0.5, 0.35, 'SHIELD BREAK!', '#f472b6', 1.35);
      }
    }
    this.hud.updateHp(this.enemyHp, this.enemy.maxHpPerShield, this.shieldsLeft);
  }

  private loop(nowMs: number): void {
    if (!this.lastTimeMs) this.lastTimeMs = nowMs;
    const dt = this.paused ? 0 : Math.min(0.05, (nowMs - this.lastTimeMs) / 1000);
    this.lastTimeMs = nowMs;
    this.elapsedSec += dt;

    if (!this.paused) {
      this.buffs.update(dt);
      this.hud.updateBuffs(this.buffs);
      this.rig.update(dt);
      this.stage.update(dt, this.state.phase === 'GUARD_PHASE', this.rig);

      if (this.state.phase === 'GUARD_PHASE') {
        if (this.nextSpawnDelay > 0) {
          this.nextSpawnDelay -= dt;
          if (this.nextSpawnDelay <= 0) {
            if (this.qte.isRoundComplete()) {
              this.finishGuardPhase();
            } else {
              this.spawnNextQTE();
            }
          }
        } else {
          const tick = this.qte.update(dt, this.buffs.autoGuardCharges > 0);
          if (tick) {
            if (tick.consumedAutoGuard) {
              this.buffs.consumeAutoGuard();
              this.hud.updateBuffs(this.buffs);
            }
            this.onJudgeResolved(tick.result);
          }
        }
      } else if (this.state.phase === 'FEVER_TIME') {
        const ended = this.fever.update(dt);
        this.hud.showFever(true, this.fever.timeLeft, this.fever.combo);
        if (ended) {
          this.hud.showFever(false);
          this.startGuardPhase();
        }
      }
    }

    this.stage.render(
      this.rig,
      this.state.phase === 'GUARD_PHASE' && this.nextSpawnDelay <= 0 ? this.qte.activeTarget : null,
      this.state.phase === 'FEVER_TIME',
      this.elapsedSec,
    );

    requestAnimationFrame((t) => this.loop(t));
  }
}

new GameApp();
