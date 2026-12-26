import type { JudgeGrade } from '../core/StateMachine';
import type { BuffManager } from '../gameplay/BuffManager';

export class HudController {
  private enemyNameEl = document.getElementById('enemy-name') as HTMLElement;
  private enemyAvatarEl = document.getElementById('enemy-avatar') as HTMLElement;
  private hpFill = document.getElementById('hp-fill') as HTMLElement;
  private hpLag = document.getElementById('hp-lag') as HTMLElement;
  private hpText = document.getElementById('enemy-hp-text') as HTMLElement;
  private shieldsContainer = document.getElementById('phase-shields') as HTMLElement;
  private shields: HTMLElement[] = [];
  private dialogue = document.getElementById('dialogue-bubble') as HTMLElement;

  private roundSlotsContainer = document.getElementById('round-slots') as HTMLElement;
  private roundProgressFill = document.getElementById('round-progress-fill') as HTMLElement;
  private slotElements: HTMLElement[] = [];

  private feverBanner = document.getElementById('fever-banner') as HTMLElement;
  private feverTimeLeft = document.getElementById('fever-time-left') as HTMLElement;
  private feverComboCount = document.getElementById('fever-combo-count') as HTMLElement;

  private btn2x = document.getElementById('btn-buff-2x') as HTMLButtonElement;
  private sub2x = document.getElementById('sub-buff-2x') as HTMLElement;
  private btnAuto = document.getElementById('btn-buff-auto') as HTMLButtonElement;
  private subAuto = document.getElementById('sub-buff-auto') as HTMLElement;
  private btn10x = document.getElementById('btn-buff-10x') as HTMLButtonElement;
  private sub10x = document.getElementById('sub-buff-10x') as HTMLElement;

  constructor() {
    this.initRoundSlots();
  }

  private initRoundSlots(): void {
    this.roundSlotsContainer.innerHTML = '';
    this.slotElements = [];
    for (let i = 0; i < 10; i++) {
      const el = document.createElement('div');
      el.className = 'round-slot';
      if (i === 3) {
        el.classList.add('is-special');
        el.textContent = '✦';
      } else if (i === 9) {
        el.classList.add('is-fever');
        el.textContent = '🔥';
      } else {
        el.textContent = '🛡️';
      }
      this.roundSlotsContainer.appendChild(el);
      this.slotElements.push(el);
    }
  }

  setEnemyProfile(name: string, maxShields: number): void {
    this.enemyNameEl.textContent = name;
    this.enemyAvatarEl.textContent = name.slice(0, 1) || '敵';
    this.shieldsContainer.innerHTML = '';
    this.shields = [];
    for (let i = 0; i < maxShields; i++) {
      const span = document.createElement('span');
      span.className = 'shield active';
      span.textContent = '🛡️';
      this.shieldsContainer.appendChild(span);
      this.shields.push(span);
    }
  }

  updateHp(hp: number, maxHp: number, shieldsLeft: number): void {
    const pct = Math.max(0, Math.min(100, (hp / maxHp) * 100));
    this.hpFill.style.width = `${pct}%`;
    this.hpLag.style.width = `${pct}%`;
    this.hpText.textContent = `${Math.max(0, Math.ceil(hp))} / ${maxHp}`;

    this.shields.forEach((el, idx) => {
      el.classList.toggle('active', idx < shieldsLeft);
    });
  }

  updateRounds(results: (JudgeGrade | null)[], currentIndex: number): void {
    results.forEach((res, idx) => {
      const el = this.slotElements[idx];
      el.classList.remove('is-current', 'res-perfect', 'res-good', 'res-late', 'res-miss');
      if (idx === currentIndex) {
        el.classList.add('is-current');
      }
      if (res) {
        el.classList.add(`res-${res}`);
        el.textContent = res === 'miss' ? '✕' : res === 'perfect' ? '★' : '✓';
      } else {
        el.textContent = idx === 3 ? '✦' : idx === 9 ? '🔥' : '🛡️';
      }
    });
    this.roundProgressFill.style.width = `${(currentIndex / 10) * 100}%`;
  }

  updateBuffs(buffs: BuffManager): void {
    this.btn2x.classList.toggle('is-active', buffs.x2TimeLeft > 0);
    this.sub2x.textContent =
      buffs.x2TimeLeft > 0 ? `生效中 ${buffs.x2TimeLeft.toFixed(1)}s` : '點擊啟動 (15s)';

    this.btnAuto.classList.toggle('is-active', buffs.autoGuardCharges > 0);
    this.subAuto.textContent =
      buffs.autoGuardCharges > 0 ? `剩餘 ${buffs.autoGuardCharges} 次` : '點擊啟動 (3次)';

    this.btn10x.classList.toggle('is-active', buffs.x10TimeLeft > 0);
    this.sub10x.textContent =
      buffs.x10TimeLeft > 0 ? `生效中 ${buffs.x10TimeLeft.toFixed(1)}s` : '點擊啟動 (5s)';
  }

  setDialogue(text: string): void {
    this.dialogue.textContent = text;
  }

  showFever(active: boolean, timeLeft = 0, combo = 0): void {
    this.feverBanner.classList.toggle('hidden', !active);
    if (active) {
      this.feverTimeLeft.textContent = timeLeft.toFixed(1);
      this.feverComboCount.textContent = String(combo);
    }
  }
}
