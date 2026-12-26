import './style.css';
import { AudioManager } from './core/AudioManager';
import { StateMachine, type JudgeResult } from './core/StateMachine';
import { QTEManager } from './gameplay/QTEManager';
import { FeverManager } from './gameplay/FeverManager';
import { BuffManager } from './gameplay/BuffManager';
import { VocabManager } from './gameplay/VocabManager';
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
  private vocab = new VocabManager();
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
  private feverSinceChestBreak = 0;
  private pendingNextEnemy: EnemyProfile | null = null;
  private pendingNextDifficulty = 1;

  private startModal = document.getElementById('start-modal') as HTMLElement;
  private vocabModal = document.getElementById('vocab-modal') as HTMLElement;
  private victoryModal = document.getElementById('victory-modal') as HTMLElement;
  private victoryTitleEl = document.getElementById('victory-title') as HTMLElement;
  private victoryStatsEl = document.getElementById('victory-stats') as HTMLElement;
  private victoryNextEl = document.getElementById('victory-next-info') as HTMLElement;
  private navVocabBtn = document.getElementById('nav-vocab') as HTMLButtonElement;
  private vocabSummaryEl = document.getElementById('vocab-summary') as HTMLElement;
  private vocabLevelGridEl = document.getElementById('vocab-level-grid') as HTMLElement;
  private canvasEl = document.getElementById('stage-canvas') as HTMLCanvasElement;

  constructor() {
    this.stage = new StageCanvas(this.canvasEl);
    this.bindEvents();
    void this.initAll();
    subscribeConfigUpdates(() => {
      void this.loadAndApplyConfig(true);
    });
    requestAnimationFrame((t) => this.loop(t));
  }

  private async initAll(): Promise<void> {
    await Promise.all([this.vocab.init(), this.loadAndApplyConfig(true)]);
    this.refreshVocabUI();
  }

  private refreshVocabUI(): void {
    const stats = this.vocab.getStats();
    this.navVocabBtn.textContent = `📚 Lv.${stats.currentLevel} (${stats.masteredTotal}/${stats.totalWords})`;
    this.vocabSummaryEl.textContent = `總精熟：${stats.masteredTotal} / ${stats.totalWords} 字｜Lv.${stats.currentLevel} 進度：${stats.levelMastered}/${stats.levelTotal}`;

    this.vocabLevelGridEl.innerHTML = '';
    for (let lv = 1; lv <= 10; lv++) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'vocab-lv-btn' + (lv === stats.currentLevel ? ' is-active' : '');
      btn.textContent = `Lv.${lv}`;
      btn.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        this.vocab.setDifficulty(lv);
        this.refreshVocabUI();
      });
      this.vocabLevelGridEl.appendChild(btn);
    }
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
            this.hud.setReplyDialogue(pickRandom(this.enemy.dialogues.fever));
          }
          this.hud.showFever(true, this.fever.timeLeft, this.fever.combo);
        }
      }
    });

    document.getElementById('btn-open-admin')?.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      window.open(`${import.meta.env.BASE_URL}admin.html`, '_blank');
    });

    document.getElementById('btn-fullscreen')?.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      if (!document.fullscreenElement) {
        void document.documentElement.requestFullscreen?.();
      } else {
        void document.exitFullscreen?.();
      }
    });

    document.getElementById('nav-vocab')?.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      this.paused = true;
      this.refreshVocabUI();
      this.vocabModal.classList.remove('hidden');
    });
    document.getElementById('btn-vocab-close')?.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      this.vocabModal.classList.add('hidden');
      this.paused = false;
      this.lastTimeMs = performance.now();
    });
    document.getElementById('btn-vocab-reset')?.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      this.vocab.resetProgress();
      this.refreshVocabUI();
    });
    document.getElementById('btn-victory-next')?.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      this.startPendingNextStage();
    });
    document.getElementById('nav-stats')?.addEventListener('pointerdown', () => {
      const stats = this.vocab.getStats();
      this.hud.setDialogue(
        `[${this.enemy.name}] 總傷害：${this.totalScore.toLocaleString()}｜單字畢業：${stats.masteredTotal}/${stats.totalWords}`,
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
    this.feverSinceChestBreak = 0;
    this.buffs.reset();
    this.rig.reset();
    this.stage.setChestBroken(false);
    this.hud.updateHp(this.enemyHp, this.enemy.maxHpPerShield, this.shieldsLeft);
    this.hud.setReplyDialogue(null);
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
    const speedFactor = Math.max(0.85, 1.3 - (this.enemy.maxShields - this.shieldsLeft) * 0.12);
    const previewSec = Math.max(0.75, 1.0 - (this.enemy.maxShields - this.shieldsLeft) * 0.08);
    const question = this.vocab.drawQuestion();
    this.qte.spawnNext(question, speedFactor, previewSec);
    this.hud.updateRounds(this.qte.results, this.qte.roundIndex);
    const ultPrefix = question.isUltimateChance ? '⚡大招題 ' : '';
    this.hud.setDialogue(`${ultPrefix}${question.promptText}（${question.promptSub}）`);
    this.hud.setReplyDialogue(null);
  }

  private onJudgeResolved(res: JudgeResult): void {
    const t = this.qte.activeTarget;
    const tappedChoice =
      t && res.tappedIndex !== undefined ? t.choices[res.tappedIndex] : t?.choices[t.question.correctIndex];
    const nx = tappedChoice ? tappedChoice.nx : 0.5;
    const ny = tappedChoice ? tappedChoice.ny : 0.65;

    if (res.isValidAttack && t) {
      const mastery = this.vocab.recordCorrect(t.question.word.id);
      this.refreshVocabUI();

      if (mastery.isUltimate) {
        this.audio.playPerfect();
        this.rig.triggerHit(1.6);
        this.stage.triggerUltimateEffect(t.question.word.en, t.question.word.zh);
        this.hud.setReplyDialogue(
          `「${t.question.word.en}（${t.question.word.zh}）」5次精熟大招！以後不會再出現了！`,
        );
        vibrate(45);
      } else if (res.grade === 'perfect') {
        this.audio.playPerfect();
        this.rig.triggerHit(1.2);
        this.stage.triggerHitFeedback(1.1, '#4ade80');
        this.stage.spawnFloatingText(
          nx,
          ny,
          `PERFECT! -${res.counterDamage} (${mastery.newCount}/5)`,
          '#4ade80',
          1.15,
        );
        this.hud.setReplyDialogue(pickRandom(this.enemy.dialogues.perfect));
        vibrate(18);
      } else if (res.grade === 'good') {
        this.audio.playHit(res.effectRatio);
        this.rig.triggerHit(0.8);
        this.stage.triggerHitFeedback(0.75, '#38bdf8');
        this.stage.spawnFloatingText(
          nx,
          ny,
          `GOOD -${res.counterDamage} (${mastery.newCount}/5)`,
          '#38bdf8',
          1.0,
        );
        this.hud.setReplyDialogue(pickRandom(this.enemy.dialogues.late));
      } else {
        this.audio.playHit(res.effectRatio);
        this.rig.triggerHit(0.6);
        this.stage.triggerHitFeedback(0.55, '#fb923c');
        this.stage.spawnFloatingText(
          nx,
          ny,
          `INSIDE +1s (${mastery.newCount}/5)`,
          '#fb923c',
          0.95,
        );
        this.hud.setReplyDialogue(pickRandom(this.enemy.dialogues.late));
      }
    } else {
      this.audio.playMiss();
      this.rig.triggerEnemySlash();
      this.stage.triggerEnemyAttackFeedback();
      const word = t?.question.word;
      const answerHint = word ? `${word.en} = ${word.zh}` : '';
      const label = res.isWrongAnswer ? 'WRONG!' : 'MISS!';
      this.stage.spawnFloatingText(nx, ny, label, '#ef4444', 1.15);
      this.hud.setReplyDialogue(
        answerHint ? `${res.isWrongAnswer ? '答錯了' : '超時了'}！正解：${answerHint}` : pickRandom(this.enemy.dialogues.miss),
      );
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
        this.feverSinceChestBreak = 0;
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
      this.hud.setReplyDialogue(
        this.rig.chestBroken
          ? '呀啊——！！胸、胸甲居然被打碎了…不許一直盯著看！！'
          : pickRandom(this.enemy.dialogues.fever),
      );
    } else {
      this.hud.setReplyDialogue('10 次攻擊全數失誤…直接進入下一輪！');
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
        this.hud.setReplyDialogue(pickRandom(this.enemy.dialogues.clear));
        this.stage.spawnFloatingText(0.5, 0.42, 'STAGE CLEAR!', '#fde047', 1.5);

        const pool =
          this.config.enemies.length > 1
            ? this.config.enemies.filter((e) => e.id !== this.enemy.id)
            : this.config.enemies;
        this.pendingNextEnemy = pool[Math.floor(Math.random() * pool.length)];
        this.pendingNextDifficulty = Math.floor(Math.random() * 10) + 1;

        const stats = this.vocab.getStats();
        this.victoryTitleEl.textContent = `🏆 擊敗 ${this.enemy.name}！`;
        this.victoryStatsEl.innerHTML = [
          `<div>⚔️ 本場累計傷害：<strong>${this.totalScore.toLocaleString()}</strong></div>`,
          `<div>📚 當前單字難度：<strong>Lv.${stats.currentLevel}</strong></div>`,
          `<div>🎓 單字畢業進度：<strong>${stats.masteredTotal} / ${stats.totalWords}</strong></div>`,
        ].join('');
        this.victoryNextEl.textContent = `下一戰隨機挑戰：${this.pendingNextEnemy.name}（單字 Lv.${this.pendingNextDifficulty}）`;

        setTimeout(() => {
          if (this.state.phase === 'STAGE_CLEAR') {
            this.victoryModal.classList.remove('hidden');
          }
        }, 900);
      } else {
        this.enemyHp = this.enemy.maxHpPerShield;
        this.stage.spawnFloatingText(0.5, 0.35, 'SHIELD BREAK!', '#f472b6', 1.35);
      }
    }
    this.hud.updateHp(this.enemyHp, this.enemy.maxHpPerShield, this.shieldsLeft);
  }

  private startPendingNextStage(): void {
    this.victoryModal.classList.add('hidden');
    const next = this.pendingNextEnemy ?? this.enemy;
    this.vocab.setDifficulty(this.pendingNextDifficulty);
    this.refreshVocabUI();

    this.config.activeEnemyId = next.id;
    this.enemy = next;
    void this.stage.applyEnemy(next).then(() => {
      this.hud.setEnemyProfile(next.name, next.maxShields);
      this.resetGame();
    });
  }

  private loop(nowMs: number): void {
    if (!this.lastTimeMs) this.lastTimeMs = nowMs;
    const dt = this.paused ? 0 : Math.min(0.05, (nowMs - this.lastTimeMs) / 1000);
    this.lastTimeMs = nowMs;
    this.elapsedSec += dt;

    if (!this.paused) {
      this.buffs.update(dt);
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
            }
            this.onJudgeResolved(tick.result);
          }
        }
      } else if (this.state.phase === 'FEVER_TIME') {
        const ended = this.fever.update(dt);
        this.hud.showFever(true, this.fever.timeLeft, this.fever.combo);
        if (ended) {
          this.hud.showFever(false);
          if (this.rig.chestBroken) {
            this.feverSinceChestBreak += 1;
            if (this.feverSinceChestBreak >= 2) {
              this.rig.chestBroken = false;
              this.stage.setChestBroken(false);
              this.feverSinceChestBreak = 0;
              this.stage.spawnFloatingText(0.5, 0.45, '胸甲恢復！', '#38bdf8', 1.2);
            }
          }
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
