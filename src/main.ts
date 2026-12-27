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
  private statsModal = document.getElementById('stats-modal') as HTMLElement;
  private statsSummaryEl = document.getElementById('stats-summary') as HTMLElement;
  private statsEnemiesPanel = document.getElementById('stats-panel-enemies') as HTMLElement;
  private statsWordsPanel = document.getElementById('stats-panel-words') as HTMLElement;
  private victoryModal = document.getElementById('victory-modal') as HTMLElement;

  private unlockedEnemyIds: Set<string> = new Set(['isolde']);
  private defeatedCounts: Record<string, number> = {};
  private statsWordFilterLv: number | 'all' = 'all';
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
    this.loadUnlockStats();
    await Promise.all([this.vocab.init(), this.loadAndApplyConfig(true)]);
    this.syncEnemyUnlocks();
    this.refreshVocabUI();
  }

  private loadUnlockStats(): void {
    try {
      const raw = localStorage.getItem('2dshaking_unlock_stats_v1');
      if (raw) {
        const parsed = JSON.parse(raw) as { unlocked?: string[]; defeated?: Record<string, number> };
        const list = Array.isArray(parsed.unlocked) ? parsed.unlocked : ['isolde'];
        if (!list.includes('isolde')) list.unshift('isolde');
        this.unlockedEnemyIds = new Set(list);
        this.defeatedCounts = parsed.defeated ?? {};
      }
    } catch {
      this.unlockedEnemyIds = new Set(['isolde']);
      this.defeatedCounts = {};
    }
  }

  private saveUnlockStats(): void {
    try {
      localStorage.setItem(
        '2dshaking_unlock_stats_v1',
        JSON.stringify({
          unlocked: Array.from(this.unlockedEnemyIds),
          defeated: this.defeatedCounts,
        }),
      );
    } catch {
      // ignore
    }
  }

  private getUnlockRequirement(enemyId: string): { correctReq: number; masteredReq: number } {
    const table: Record<string, number> = {
      isolde: 0,
      kaguya: 5,
      akane: 10,
      camille: 20,
      chloe: 30,
      freya: 45,
      lilith: 60,
      meiling: 80,
      nyx: 100,
      seraphina: 125,
    };
    const correctReq = table[enemyId] ?? 50;
    return { correctReq, masteredReq: Math.ceil(correctReq / 5) };
  }

  private syncEnemyUnlocks(): string[] {
    const totalCorrect = this.vocab.getTotalCorrectAnswers();
    const masteredTotal = this.vocab.getStats().masteredTotal;
    const newlyUnlocked: string[] = [];

    for (const e of this.config.enemies) {
      if (this.unlockedEnemyIds.has(e.id)) continue;
      const req = this.getUnlockRequirement(e.id);
      if (totalCorrect >= req.correctReq || masteredTotal >= req.masteredReq) {
        this.unlockedEnemyIds.add(e.id);
        newlyUnlocked.push(e.name);
      }
    }

    if (newlyUnlocked.length > 0) {
      this.saveUnlockStats();
    }
    return newlyUnlocked;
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
    let target = getActiveEnemy(this.config);
    if (!this.unlockedEnemyIds.has(target.id)) {
      target = this.config.enemies.find((e) => e.id === 'isolde') ?? this.config.enemies[0];
      this.config.activeEnemyId = target.id;
    }
    this.enemy = target;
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
        this.triggerFeverAttackAt(px / this.stage.width, py / this.stage.height);
      }
    });

    window.addEventListener('keydown', (e) => {
      if (e.repeat) return;
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) return;

      const keyMap: Record<string, { index: number; nx: number; ny: number }> = {
        KeyA: { index: 0, nx: 0.42, ny: 0.54 },
        ArrowLeft: { index: 0, nx: 0.42, ny: 0.54 },
        KeyW: { index: 1, nx: 0.5, ny: 0.34 },
        ArrowUp: { index: 1, nx: 0.5, ny: 0.34 },
        KeyD: { index: 2, nx: 0.58, ny: 0.72 },
        ArrowRight: { index: 2, nx: 0.58, ny: 0.72 },
      };

      const mapped = keyMap[e.code];
      if (!mapped) return;

      if (this.state.phase === 'GUARD_PHASE') {
        e.preventDefault();
        const res = this.qte.handleChoiceIndex(mapped.index, this.buffs.getDamageMultiplier());
        if (res) {
          this.onJudgeResolved(res);
        }
      } else if (this.state.phase === 'FEVER_TIME') {
        e.preventDefault();
        this.triggerFeverAttackAt(mapped.nx, mapped.ny);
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
    document.getElementById('btn-victory-next')?.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      this.startPendingNextStage();
    });
    document.getElementById('nav-stats')?.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      this.syncEnemyUnlocks();
      this.renderStatsModal();
      this.paused = true;
      this.statsModal.classList.remove('hidden');
    });
    document.getElementById('btn-stats-close')?.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      this.statsModal.classList.add('hidden');
      this.paused = false;
      this.lastTimeMs = performance.now();
    });
    document.querySelectorAll<HTMLButtonElement>('.stats-tab-btn').forEach((btn) => {
      btn.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        const tab = btn.dataset.statsTab;
        document.querySelectorAll('.stats-tab-btn').forEach((b) => b.classList.toggle('active', b === btn));
        this.statsEnemiesPanel.classList.toggle('hidden', tab !== 'enemies');
        this.statsWordsPanel.classList.toggle('hidden', tab !== 'words');
      });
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

  private renderStatsModal(): void {
    const stats = this.vocab.getStats();
    const totalCorrect = this.vocab.getTotalCorrectAnswers();
    const unlockedCount = this.config.enemies.filter((e) => this.unlockedEnemyIds.has(e.id)).length;
    this.statsSummaryEl.textContent = `累計答對 ${totalCorrect} 題｜畢業 ${stats.masteredTotal}/${stats.totalWords} 字｜已解鎖 ${unlockedCount}/${this.config.enemies.length} 位角色`;

    const tabEnemiesBtn = document.querySelector<HTMLButtonElement>('[data-stats-tab="enemies"]');
    if (tabEnemiesBtn) {
      tabEnemiesBtn.textContent = `🛡️ 敵人解鎖 (${unlockedCount}/${this.config.enemies.length})`;
    }

    // 1. 敵人解鎖列表
    this.statsEnemiesPanel.innerHTML = '';
    for (const enemy of this.config.enemies) {
      const unlocked = this.unlockedEnemyIds.has(enemy.id);
      const isCurrent = enemy.id === this.enemy.id;
      const wins = this.defeatedCounts[enemy.id] ?? 0;
      const req = this.getUnlockRequirement(enemy.id);

      const row = document.createElement('div');
      row.className = `enemy-unlock-row${unlocked ? '' : ' is-locked'}${isCurrent ? ' is-active' : ''}`;

      const info = document.createElement('div');
      info.className = 'enemy-unlock-info';
      info.innerHTML = `
        <span class="enemy-unlock-name">${unlocked ? '🔓' : '🔒'} ${enemy.name}（${enemy.title}）</span>
        <span class="enemy-unlock-meta">${
          unlocked
            ? `已擊敗 ${wins} 次`
            : `需累計答對 ${req.correctReq} 題（目前 ${totalCorrect}/${req.correctReq}）或精熟 ${req.masteredReq} 字`
        }</span>
      `;
      row.appendChild(info);

      if (unlocked) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `enemy-action-btn${isCurrent ? ' is-current' : ''}`;
        btn.textContent = isCurrent ? '出戰中' : '⚔️ 出戰';
        if (!isCurrent) {
          btn.addEventListener('pointerdown', (e) => {
            e.preventDefault();
            this.config.activeEnemyId = enemy.id;
            this.enemy = enemy;
            this.statsModal.classList.add('hidden');
            this.paused = false;
            this.lastTimeMs = performance.now();
            void this.stage.applyEnemy(enemy).then(() => {
              this.hud.setEnemyProfile(enemy.name, enemy.maxShields);
              this.resetGame();
            });
          });
        }
        row.appendChild(btn);
      }
      this.statsEnemiesPanel.appendChild(row);
    }

    // 2. 各單字戰績列表（支援依難度篩選）
    this.statsWordsPanel.innerHTML = '';

    const levelStats = this.vocab.getLevelMasteryStats();
    const fmtRate = (m: number, t: number) => (t > 0 ? `${Math.round((m / t) * 100)}%` : '0%');

    const filterBar = document.createElement('div');
    filterBar.className = 'stats-lv-filter';
    const filterOptions: Array<{ value: number | 'all'; label: string; title: string }> = [
      {
        value: 'all',
        label: `全部 ${fmtRate(levelStats.all.mastered, levelStats.all.total)}`,
        title: `${levelStats.all.mastered}/${levelStats.all.total}`,
      },
      ...Array.from({ length: 10 }, (_, i) => {
        const lv = i + 1;
        const st = levelStats.byLevel[lv];
        return {
          value: lv,
          label: `Lv.${lv} ${fmtRate(st.mastered, st.total)}`,
          title: `${st.mastered}/${st.total}`,
        };
      }),
    ];
    for (const opt of filterOptions) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `stats-lv-btn${this.statsWordFilterLv === opt.value ? ' active' : ''}`;
      btn.textContent = opt.label;
      btn.title = opt.title;
      btn.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        this.statsWordFilterLv = opt.value;
        this.renderStatsModal();
      });
      filterBar.appendChild(btn);
    }
    this.statsWordsPanel.appendChild(filterBar);

    const allRecords = this.vocab.getWordRecords();
    const records =
      this.statsWordFilterLv === 'all'
        ? allRecords
        : allRecords.filter((r) => r.lv === this.statsWordFilterLv);

    if (records.length === 0) {
      const emptyEl = document.createElement('div');
      emptyEl.className = 'enemy-unlock-meta';
      emptyEl.textContent =
        this.statsWordFilterLv === 'all'
          ? '尚無單字作答紀錄，開始戰鬥答題後即可在此查看！'
          : `Lv.${this.statsWordFilterLv} 目前尚無作答紀錄。`;
      this.statsWordsPanel.appendChild(emptyEl);
    } else {
      for (const r of records) {
        const row = document.createElement('div');
        row.className = 'word-record-row';
        row.innerHTML = `
          <div class="word-record-main">
            <span class="word-record-en">${r.mastered ? '🎓 ' : ''}${r.en} <small>(Lv.${r.lv})</small></span>
            <span class="word-record-zh">${r.zh}</span>
          </div>
          <span class="word-record-stat">✓ ${r.correct}/5　✕ ${r.wrong}</span>
        `;
        this.statsWordsPanel.appendChild(row);
      }
    }
  }

  private resetGame(): void {
    this.enemyHp = this.enemy.maxHpPerShield;
    this.shieldsLeft = this.enemy.maxShields;
    this.totalScore = 0;
    this.feverSinceChestBreak = 0;
    this.buffs.reset();
    this.rig.reset();
    this.stage.setChestBroken(false);
    this.stage.setCleared(false);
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
    this.stage.setPoseAction('attackWindup', 0.45);
    const speedFactor = Math.max(0.85, 1.3 - (this.enemy.maxShields - this.shieldsLeft) * 0.12);
    const previewSec = Math.max(0.75, 1.0 - (this.enemy.maxShields - this.shieldsLeft) * 0.08);
    const question = this.vocab.drawQuestion();
    this.qte.spawnNext(question, speedFactor, previewSec);
    this.hud.updateRounds(this.qte.results, this.qte.roundIndex);
    const ultPrefix = question.isUltimateChance ? '⚡ ' : '';
    this.hud.setDialogue(`${ultPrefix}${question.promptText}（${question.promptSub}）`);
  }

  private triggerFeverAttackAt(nx: number, ny: number): void {
    const dmg = this.fever.tap(performance.now(), this.buffs.getDamageMultiplier());
    if (dmg <= 0) return;

    const px = nx * this.stage.width;
    const py = ny * this.stage.height;
    this.applyDamage(dmg);
    this.rig.triggerHit(0.75);
    this.stage.triggerHitFeedback(0.65, '#facc15', ny);
    this.stage.spawnSlashAt(px, py, '#fde047');
    this.stage.spawnFloatingText(nx, ny, `-${dmg}`, '#fde047', 1.1);
    this.audio.playFeverTap(this.fever.combo);
    vibrate(8);
    if (this.fever.combo % 7 === 0) {
      this.hud.setReplyDialogue(pickRandom(this.enemy.dialogues.fever));
    }
    this.hud.showFever(true, this.fever.timeLeft, this.fever.combo);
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
        this.stage.triggerHitFeedback(1.1, '#4ade80', ny);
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
        this.stage.triggerHitFeedback(0.75, '#38bdf8', ny);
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
        this.stage.triggerHitFeedback(0.55, '#fb923c', ny);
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
      if (t) {
        this.vocab.recordWrong(t.question.word.id);
      }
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
    const correctCount = this.qte.results.filter((r) => r === 'perfect' || r === 'late').length;

    let breakChance = 0;
    if (correctCount >= 10) {
      breakChance = 1;
    } else if (correctCount >= 8) {
      breakChance = 0.8;
    } else if (correctCount >= 6) {
      breakChance = 0.5;
    }

    if (breakChance > 0 && !this.rig.chestBroken) {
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
      if (this.rig.chestBroken) {
        this.feverSinceChestBreak += 1;
        if (this.feverSinceChestBreak >= 2) {
          this.rig.chestBroken = false;
          this.stage.setChestBroken(false);
          this.feverSinceChestBreak = 0;
          this.stage.spawnFloatingText(0.5, 0.45, '胸甲恢復！', '#38bdf8', 1.2);
        }
      }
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
        this.stage.setCleared(true);
        this.hud.showFever(false);
        this.hud.setReplyDialogue(pickRandom(this.enemy.dialogues.clear));
        this.stage.spawnFloatingText(0.5, 0.42, 'STAGE CLEAR!', '#fde047', 1.5);

        this.defeatedCounts[this.enemy.id] = (this.defeatedCounts[this.enemy.id] ?? 0) + 1;
        this.saveUnlockStats();
        const newlyUnlocked = this.syncEnemyUnlocks();

        const unlockedPool = this.config.enemies.filter((e) => this.unlockedEnemyIds.has(e.id));
        const pool =
          unlockedPool.length > 1
            ? unlockedPool.filter((e) => e.id !== this.enemy.id)
            : unlockedPool;
        this.pendingNextEnemy = pool[Math.floor(Math.random() * pool.length)] ?? this.enemy;
        this.pendingNextDifficulty = Math.floor(Math.random() * 10) + 1;

        const stats = this.vocab.getStats();
        this.victoryTitleEl.textContent = `🏆 擊敗 ${this.enemy.name}！`;
        this.victoryStatsEl.innerHTML = [
          `<div>⚔️ 本場累計傷害：<strong>${this.totalScore.toLocaleString()}</strong></div>`,
          `<div>📚 當前單字難度：<strong>Lv.${stats.currentLevel}</strong></div>`,
          `<div>🎓 單字畢業進度：<strong>${stats.masteredTotal} / ${stats.totalWords}</strong></div>`,
          newlyUnlocked.length > 0
            ? `<div>🔓 新解鎖角色：<strong>${newlyUnlocked.join('、')}</strong></div>`
            : '',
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
