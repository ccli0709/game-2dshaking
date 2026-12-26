/**
 * 零延遲 Web Audio 音效合成器
 * 無需外部音檔即可在手機瀏覽器即時發聲
 */
export class AudioManager {
  private ctx: AudioContext | null = null;
  private muted = false;

  unlock(): void {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
  }

  toggleMute(): boolean {
    this.muted = !this.muted;
    return this.muted;
  }

  isMuted(): boolean {
    return this.muted;
  }

  private playTone(
    freqStart: number,
    freqEnd: number,
    duration: number,
    type: OscillatorType = 'sine',
    gainPeak = 0.25,
  ): void {
    if (this.muted || !this.ctx || this.ctx.state !== 'running') return;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freqStart, now);
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), now + duration);

    gain.gain.setValueAtTime(gainPeak, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start(now);
    osc.stop(now + duration);
  }

  playPerfect(): void {
    this.playTone(880, 1760, 0.14, 'triangle', 0.28);
    this.playTone(1320, 2200, 0.18, 'sine', 0.18);
  }

  playHit(ratio: number): void {
    const base = 360 + ratio * 260;
    this.playTone(base, base * 1.25, 0.11, 'triangle', 0.2);
  }

  playMiss(): void {
    this.playTone(180, 75, 0.18, 'sawtooth', 0.22);
  }

  playFeverStart(): void {
    this.playTone(440, 880, 0.22, 'triangle', 0.25);
    setTimeout(() => this.playTone(660, 1320, 0.25, 'sine', 0.22), 90);
  }

  playFeverTap(combo: number): void {
    const pitchBoost = Math.min(combo * 14, 480);
    this.playTone(520 + pitchBoost, 260 + pitchBoost * 0.5, 0.08, 'square', 0.14);
  }
}
