import './admin.css';
import {
  CG_PART_META,
  DIALOGUE_META,
  createDefaultConfig,
  loadGameConfig,
  readFileAsDataUrl,
  saveGameConfig,
  type EnemyProfile,
  type GameConfig,
} from './storage/AssetStore';
import { JiggleRig } from './render/JigglePhysics';
import { StageCanvas } from './render/StageCanvas';

class AdminApp {
  private config: GameConfig = createDefaultConfig();
  private selectedEnemyId = 'isolde';
  private rig = new JiggleRig();
  private previewStage: StageCanvas;
  private forceHurt = false;
  private lastMs = 0;
  private elapsedSec = 0;

  private syncBadge = document.getElementById('sync-status') as HTMLElement;
  private previewEnemyLabel = document.getElementById('preview-enemy-label') as HTMLElement;
  private rosterEl = document.getElementById('enemy-roster') as HTMLElement;

  private inputName = document.getElementById('input-enemy-name') as HTMLInputElement;
  private inputHp = document.getElementById('input-enemy-hp') as HTMLInputElement;
  private inputShields = document.getElementById('input-enemy-shields') as HTMLInputElement;

  private cgPartsGrid = document.getElementById('cg-parts-grid') as HTMLElement;
  private bgPreviewBox = document.getElementById('bg-preview-box') as HTMLElement;
  private dialogueList = document.getElementById('dialogue-list') as HTMLElement;

  constructor() {
    const canvas = document.getElementById('preview-canvas') as HTMLCanvasElement;
    this.previewStage = new StageCanvas(canvas);
    void this.init();
  }

  private getCurrentEnemy(): EnemyProfile {
    return (
      this.config.enemies.find((e) => e.id === this.selectedEnemyId) ?? this.config.enemies[0]
    );
  }

  private async init(): Promise<void> {
    this.config = await loadGameConfig();
    this.selectedEnemyId = this.config.activeEnemyId;
    this.bindTabs();
    this.bindHeaderAndPreviewControls();
    this.renderRoster();
    this.renderFormFromEnemy();
    await this.previewStage.applyEnemy(this.getCurrentEnemy());
    requestAnimationFrame((t) => this.loop(t));
  }

  private bindTabs(): void {
    const tabs = Array.from(document.querySelectorAll<HTMLButtonElement>('.tab-btn'));
    const panels = Array.from(document.querySelectorAll<HTMLElement>('.tab-panel'));

    tabs.forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = btn.dataset.tab;
        tabs.forEach((t) => t.classList.toggle('active', t === btn));
        panels.forEach((p) => p.classList.toggle('active', p.id === `panel-${target}`));
      });
    });
  }

  private bindHeaderAndPreviewControls(): void {
    window.addEventListener('resize', () => this.previewStage.resize());

    document.getElementById('btn-open-front')?.addEventListener('click', () => {
      window.open(`${import.meta.env.BASE_URL}index.html`, '_blank');
    });

    document.getElementById('btn-reset-all')?.addEventListener('click', async () => {
      if (!confirm('確定要還原所有 10 位敵人設定、貼圖與台詞為預設值嗎？')) return;
      this.config = createDefaultConfig();
      this.selectedEnemyId = this.config.activeEnemyId;
      await this.persistAndSync();
      this.renderRoster();
      this.renderFormFromEnemy();
    });

    document.getElementById('btn-export')?.addEventListener('click', () => {
      const blob = new Blob([JSON.stringify(this.config, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `2dshaking-config-${Date.now()}.json`;
      a.click();
      URL.revokeObjectURL(url);
    });

    const importInput = document.getElementById('input-import') as HTMLInputElement;
    importInput.addEventListener('change', async () => {
      const file = importInput.files?.[0];
      if (!file) return;
      try {
        const text = await file.text();
        const parsed = JSON.parse(text) as GameConfig;
        if (!Array.isArray(parsed.enemies) || parsed.enemies.length === 0) {
          throw new Error('Invalid format');
        }
        this.config = parsed;
        this.selectedEnemyId = this.config.activeEnemyId;
        await this.persistAndSync();
        this.renderRoster();
        this.renderFormFromEnemy();
      } catch {
        alert('JSON 格式錯誤，匯入失敗');
      } finally {
        importInput.value = '';
      }
    });

    // 基本資料連動當前選中敵人
    this.inputName.addEventListener('input', () => {
      const enemy = this.getCurrentEnemy();
      enemy.name = this.inputName.value.trim() || enemy.name;
      this.previewEnemyLabel.textContent = `${enemy.name} (${enemy.title})`;
      this.renderRoster();
      void this.persistAndSync(false);
    });
    this.inputHp.addEventListener('change', () => {
      const enemy = this.getCurrentEnemy();
      enemy.maxHpPerShield = Math.max(100, Number(this.inputHp.value) || 10000);
      void this.persistAndSync(false);
    });
    this.inputShields.addEventListener('change', () => {
      const enemy = this.getCurrentEnemy();
      enemy.maxShields = Math.max(1, Math.min(10, Number(this.inputShields.value) || 3));
      void this.persistAndSync(false);
    });

    // 背景上傳 / 清除
    const bgFile = document.getElementById('input-bg-file') as HTMLInputElement;
    bgFile.addEventListener('change', async () => {
      const file = bgFile.files?.[0];
      if (!file) return;
      this.getCurrentEnemy().backgroundImage = await readFileAsDataUrl(file);
      await this.persistAndSync();
      this.renderBgPreview();
      bgFile.value = '';
    });

    document.getElementById('btn-bg-clear')?.addEventListener('click', async () => {
      this.getCurrentEnemy().backgroundImage = null;
      await this.persistAndSync();
      this.renderBgPreview();
    });

    // 右側預覽動作測試
    document.getElementById('btn-test-hit')?.addEventListener('click', () => {
      this.rig.triggerHit(1.2);
      this.previewStage.triggerHitFeedback(1.0, '#fde047');
    });
    document.getElementById('btn-test-lunge')?.addEventListener('click', () => {
      this.rig.triggerEnemySlash();
      this.previewStage.triggerEnemyAttackFeedback();
    });
    const btnToggleHurt = document.getElementById('btn-toggle-hurt') as HTMLButtonElement;
    btnToggleHurt.addEventListener('click', () => {
      this.forceHurt = !this.forceHurt;
      this.previewStage.setForceHurtPreview(this.forceHurt);
      btnToggleHurt.textContent = this.forceHurt ? '🙂 切回正常表情' : '😤 切換受擊表情';
    });

    const btnChestBreak = document.getElementById('btn-test-chest-break') as HTMLButtonElement;
    btnChestBreak.addEventListener('click', () => {
      if (!this.rig.chestBroken) {
        this.rig.chestBroken = true;
        this.rig.triggerHit(1.5);
        this.previewStage.triggerChestBreakEffect();
        btnChestBreak.textContent = '🛡️ 恢復完整胸甲';
      } else {
        this.rig.chestBroken = false;
        this.previewStage.setChestBroken(false);
        btnChestBreak.textContent = '💔 測試胸甲破碎';
      }
    });
  }

  private renderRoster(): void {
    this.rosterEl.innerHTML = '';
    this.config.enemies.forEach((enemy, idx) => {
      const isSelected = enemy.id === this.selectedEnemyId;
      const isActive = enemy.id === this.config.activeEnemyId;

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `enemy-chip ${isSelected ? 'is-selected' : ''}`;
      btn.innerHTML = `
        <div class="enemy-chip-name">
          <span>${idx + 1}. ${enemy.name}</span>
          ${isActive ? '<span class="badge-active">出戰中</span>' : ''}
        </div>
        <div class="enemy-chip-title">${enemy.title}</div>
      `;

      btn.addEventListener('click', async () => {
        this.selectedEnemyId = enemy.id;
        this.config.activeEnemyId = enemy.id;
        this.rig.chestBroken = false;
        this.previewStage.setChestBroken(false);
        const btnChestBreak = document.getElementById('btn-test-chest-break');
        if (btnChestBreak) btnChestBreak.textContent = '💔 測試胸甲破碎';
        await this.persistAndSync(true);
        this.renderRoster();
        this.renderFormFromEnemy();
      });

      this.rosterEl.appendChild(btn);
    });
  }

  private renderFormFromEnemy(): void {
    const enemy = this.getCurrentEnemy();
    this.inputName.value = enemy.name;
    this.inputHp.value = String(enemy.maxHpPerShield);
    this.inputShields.value = String(enemy.maxShields);
    this.previewEnemyLabel.textContent = `${enemy.name} (${enemy.title})`;

    this.renderCgPartCards(enemy);
    this.renderBgPreview();
    this.renderDialogueEditors(enemy);
  }

  private renderCgPartCards(enemy: EnemyProfile): void {
    this.cgPartsGrid.innerHTML = '';

    CG_PART_META.forEach((meta) => {
      const part = enemy.cgParts[meta.key];
      const card = document.createElement('div');
      card.className = 'cg-part-card';
      card.innerHTML = `
        <div class="cg-part-head">
          <div>
            <div class="cg-part-title">${meta.label}</div>
            <div class="cg-part-hint">${meta.hint}</div>
          </div>
        </div>
        <div class="cg-part-body">
          <div class="cg-thumb">${part.image ? `<img src="${part.image}" alt="${meta.label}" />` : '預設向量'}</div>
          <div class="cg-controls">
            <div class="cg-actions">
              <label class="btn btn-primary file-btn">
                上傳圖片
                <input type="file" accept="image/*" hidden data-upload="${meta.key}" />
              </label>
              <button class="btn btn-danger" type="button" data-clear="${meta.key}">清除</button>
            </div>
            <label class="slider-row">
              <span>X 偏移</span>
              <input type="range" min="-150" max="150" value="${part.offsetX}" data-ox="${meta.key}" />
              <span>${part.offsetX}</span>
            </label>
            <label class="slider-row">
              <span>Y 偏移</span>
              <input type="range" min="-150" max="150" value="${part.offsetY}" data-oy="${meta.key}" />
              <span>${part.offsetY}</span>
            </label>
            <label class="slider-row">
              <span>縮放</span>
              <input type="range" min="0.3" max="2.5" step="0.05" value="${part.scale}" data-scale="${meta.key}" />
              <span>${part.scale.toFixed(2)}</span>
            </label>
          </div>
        </div>
      `;

      const fileInput = card.querySelector<HTMLInputElement>(`[data-upload="${meta.key}"]`)!;
      fileInput.addEventListener('change', async () => {
        const file = fileInput.files?.[0];
        if (!file) return;
        part.image = await readFileAsDataUrl(file);
        await this.persistAndSync();
        this.renderCgPartCards(enemy);
      });

      const clearBtn = card.querySelector<HTMLButtonElement>(`[data-clear="${meta.key}"]`)!;
      clearBtn.addEventListener('click', async () => {
        part.image = null;
        part.offsetX = 0;
        part.offsetY = 0;
        part.scale = 1;
        await this.persistAndSync();
        this.renderCgPartCards(enemy);
      });

      const bindSlider = (
        attr: string,
        prop: 'offsetX' | 'offsetY' | 'scale',
        format?: (v: number) => string,
      ) => {
        const input = card.querySelector<HTMLInputElement>(`[${attr}="${meta.key}"]`)!;
        const valSpan = input.parentElement?.querySelector('span:last-child') as HTMLElement;
        input.addEventListener('input', () => {
          const val = Number(input.value);
          part[prop] = val;
          valSpan.textContent = format ? format(val) : String(val);
          void this.persistAndSync(false);
        });
      };

      bindSlider('data-ox', 'offsetX');
      bindSlider('data-oy', 'offsetY');
      bindSlider('data-scale', 'scale', (v) => v.toFixed(2));

      this.cgPartsGrid.appendChild(card);
    });
  }

  private renderBgPreview(): void {
    const bg = this.getCurrentEnemy().backgroundImage;
    if (bg) {
      this.bgPreviewBox.innerHTML = `<img src="${bg}" alt="背景預覽" />`;
    } else {
      this.bgPreviewBox.innerHTML = '<span>尚未上傳自訂背景（使用預設背景）</span>';
    }
  }

  private renderDialogueEditors(enemy: EnemyProfile): void {
    this.dialogueList.innerHTML = '';
    DIALOGUE_META.forEach((meta) => {
      const wrap = document.createElement('div');
      wrap.className = 'dialogue-item';
      const lines = enemy.dialogues[meta.key].join('\n');
      wrap.innerHTML = `
        <label>${meta.label}</label>
        <textarea data-dlg="${meta.key}">${lines}</textarea>
      `;
      const ta = wrap.querySelector('textarea')!;
      ta.addEventListener('input', () => {
        enemy.dialogues[meta.key] = ta.value
          .split('\n')
          .map((s) => s.trim())
          .filter(Boolean);
        void this.persistAndSync(false);
      });
      this.dialogueList.appendChild(wrap);
    });
  }

  private async persistAndSync(reloadTextures = true): Promise<void> {
    this.syncBadge.textContent = '儲存中…';
    await saveGameConfig(this.config);
    if (reloadTextures) {
      await this.previewStage.applyEnemy(this.getCurrentEnemy());
    }
    this.syncBadge.textContent = '已同步至本機資料庫';
  }

  private loop(nowMs: number): void {
    if (!this.lastMs) this.lastMs = nowMs;
    const dt = Math.min(0.05, (nowMs - this.lastMs) / 1000);
    this.lastMs = nowMs;
    this.elapsedSec += dt;

    this.rig.update(dt);
    this.previewStage.update(dt);
    this.previewStage.render(this.rig, null, false, this.elapsedSec);

    requestAnimationFrame((t) => this.loop(t));
  }
}

new AdminApp();
