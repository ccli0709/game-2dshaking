export interface VocabWord {
  id: number;
  en: string;
  zh: string;
  pos: string;
  lv: number;
}

export type QuestionDirection = 'en2zh' | 'zh2en';

export interface VocabQuestion {
  word: VocabWord;
  direction: QuestionDirection;
  promptText: string;
  promptSub: string;
  options: string[];
  correctIndex: number;
  /** 答對前的累積次數 (0~4)，若為 4 代表本次答對即為第 5 次（觸發大招） */
  prevCorrectCount: number;
  /** 本題是否為第 5 次（大招題） */
  isUltimateChance: boolean;
}

interface StoredVocabState {
  difficulty: number;
  correctCounts: Record<number, number>;
  wrongCounts?: Record<number, number>;
  activePoolIds: number[];
}

export interface WordRecord {
  id: number;
  en: string;
  zh: string;
  lv: number;
  correct: number;
  wrong: number;
  mastered: boolean;
}

const STORAGE_KEY = '2dshaking_vocab_progress_v1';
const ACTIVE_POOL_SIZE = 24;
export const MASTERY_THRESHOLD = 5;

const FALLBACK_WORDS: VocabWord[] = [
  { id: 1, en: 'bonus', zh: '獎金', pos: 'n.', lv: 1 },
  { id: 2, en: 'agenda', zh: '議程', pos: 'n.', lv: 1 },
  { id: 3, en: 'invoice', zh: '發票', pos: 'n.', lv: 1 },
  { id: 4, en: 'deadline', zh: '截止期限', pos: 'n.', lv: 1 },
  { id: 5, en: 'confirm', zh: '確認', pos: 'v.', lv: 1 },
  { id: 6, en: 'cancel', zh: '取消', pos: 'v.', lv: 1 },
];

export class VocabManager {
  private words: VocabWord[] = [];
  private byId = new Map<number, VocabWord>();
  private state: StoredVocabState = {
    difficulty: 1,
    correctCounts: {},
    activePoolIds: [],
  };
  private lastWordId: number | null = null;
  loaded = false;

  async init(): Promise<void> {
    try {
      const res = await fetch(`${import.meta.env.BASE_URL}assets/vocab/toeic5000.json`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = (await res.json()) as VocabWord[];
      this.words = Array.isArray(data) && data.length >= 3 ? data : FALLBACK_WORDS;
    } catch {
      this.words = FALLBACK_WORDS;
    }

    this.byId.clear();
    for (const w of this.words) {
      this.byId.set(w.id, w);
    }

    this.loadState();
    this.refillActivePool();
    this.loaded = true;
  }

  private loadState(): void {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<StoredVocabState>;
        this.state = {
          difficulty: Math.min(10, Math.max(1, Number(parsed.difficulty) || 1)),
          correctCounts: parsed.correctCounts ?? {},
          wrongCounts: parsed.wrongCounts ?? {},
          activePoolIds: Array.isArray(parsed.activePoolIds) ? parsed.activePoolIds : [],
        };
      }
    } catch {
      // ignore corrupted storage
    }
  }

  private saveState(): void {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.state));
    } catch {
      // ignore quota errors
    }
  }

  get difficulty(): number {
    return this.state.difficulty;
  }

  setDifficulty(lv: number): void {
    const clamped = Math.min(10, Math.max(1, Math.round(lv)));
    if (clamped === this.state.difficulty) return;
    this.state.difficulty = clamped;
    this.state.activePoolIds = [];
    this.refillActivePool();
    this.saveState();
  }

  getCorrectCount(wordId: number): number {
    return this.state.correctCounts[wordId] ?? 0;
  }

  isMastered(wordId: number): boolean {
    return this.getCorrectCount(wordId) >= MASTERY_THRESHOLD;
  }

  private refillActivePool(): void {
    // 過濾掉已畢業或不存在的字
    this.state.activePoolIds = this.state.activePoolIds.filter((id) => {
      const w = this.byId.get(id);
      return w && w.lv === this.state.difficulty && !this.isMastered(id);
    });

    if (this.state.activePoolIds.length >= ACTIVE_POOL_SIZE) return;

    const inPool = new Set(this.state.activePoolIds);
    const candidates = this.words.filter(
      (w) => w.lv === this.state.difficulty && !this.isMastered(w.id) && !inPool.has(w.id),
    );

    // 若當前難度全部畢業，則從未畢業的任意難度補字
    const poolSource =
      candidates.length > 0
        ? candidates
        : this.words.filter((w) => !this.isMastered(w.id) && !inPool.has(w.id));

    while (this.state.activePoolIds.length < ACTIVE_POOL_SIZE && poolSource.length > 0) {
      const pickIdx = Math.floor(Math.random() * poolSource.length);
      const picked = poolSource.splice(pickIdx, 1)[0];
      this.state.activePoolIds.push(picked.id);
    }
    this.saveState();
  }

  drawQuestion(): VocabQuestion {
    this.refillActivePool();

    let pool = this.state.activePoolIds
      .map((id) => this.byId.get(id))
      .filter((w): w is VocabWord => Boolean(w));

    // 極端情況：5000 字全部畢業，暫時從當前難度抽字練習
    if (pool.length === 0) {
      pool = this.words.filter((w) => w.lv === this.state.difficulty);
      if (pool.length === 0) pool = this.words;
    }

    const masteredPool = this.words.filter((w) => this.isMastered(w.id));
    let target: VocabWord;
    if (masteredPool.length > 0 && Math.random() < 0.001) {
      const mFiltered =
        masteredPool.length > 1 ? masteredPool.filter((w) => w.id !== this.lastWordId) : masteredPool;
      target = mFiltered[Math.floor(Math.random() * mFiltered.length)];
    } else {
      const filtered = pool.length > 1 ? pool.filter((w) => w.id !== this.lastWordId) : pool;
      target = filtered[Math.floor(Math.random() * filtered.length)];
    }
    this.lastWordId = target.id;

    const direction: QuestionDirection = Math.random() < 0.5 ? 'en2zh' : 'zh2en';
    const distractors = this.pickDistractors(target, 2);

    const correctLabel = direction === 'en2zh' ? target.zh : target.en;
    const rawOptions = [
      { label: correctLabel, isCorrect: true },
      ...distractors.map((d) => ({
        label: direction === 'en2zh' ? d.zh : d.en,
        isCorrect: false,
      })),
    ];

    // Fisher-Yates shuffle
    for (let i = rawOptions.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [rawOptions[i], rawOptions[j]] = [rawOptions[j], rawOptions[i]];
    }

    const correctIndex = rawOptions.findIndex((o) => o.isCorrect);
    const prevCorrectCount = this.getCorrectCount(target.id);

    return {
      word: target,
      direction,
      promptText: direction === 'en2zh' ? target.en : target.zh,
      promptSub: `${target.pos} · Lv.${target.lv} (${prevCorrectCount}/${MASTERY_THRESHOLD})`,
      options: rawOptions.map((o) => o.label),
      correctIndex,
      prevCorrectCount,
      isUltimateChance: prevCorrectCount === MASTERY_THRESHOLD - 1,
    };
  }

  private pickDistractors(target: VocabWord, count: number): VocabWord[] {
    const usedText = new Set<string>([target.en.toLowerCase(), target.zh]);
    const samePos = this.words.filter(
      (w) =>
        w.id !== target.id &&
        w.pos === target.pos &&
        Math.abs(w.lv - target.lv) <= 2 &&
        !usedText.has(w.en.toLowerCase()) &&
        !usedText.has(w.zh),
    );
    const fallback = this.words.filter(
      (w) => w.id !== target.id && !usedText.has(w.en.toLowerCase()) && !usedText.has(w.zh),
    );

    const result: VocabWord[] = [];
    const source = samePos.length >= count ? samePos : fallback;

    for (let attempt = 0; attempt < 40 && result.length < count && source.length > 0; attempt++) {
      const cand = source[Math.floor(Math.random() * source.length)];
      if (!usedText.has(cand.en.toLowerCase()) && !usedText.has(cand.zh)) {
        usedText.add(cand.en.toLowerCase());
        usedText.add(cand.zh);
        result.push(cand);
      }
    }
    return result;
  }

  recordCorrect(wordId: number): { newCount: number; isUltimate: boolean; mastered: boolean } {
    const prev = this.getCorrectCount(wordId);
    const newCount = Math.min(MASTERY_THRESHOLD, prev + 1);
    this.state.correctCounts[wordId] = newCount;

    const isUltimate = prev < MASTERY_THRESHOLD && newCount === MASTERY_THRESHOLD;
    const mastered = newCount >= MASTERY_THRESHOLD;

    if (mastered) {
      this.state.activePoolIds = this.state.activePoolIds.filter((id) => id !== wordId);
      this.refillActivePool();
    } else {
      this.saveState();
    }

    return { newCount, isUltimate, mastered };
  }

  recordWrong(wordId: number): void {
    const wc = this.state.wrongCounts ?? {};
    wc[wordId] = (wc[wordId] ?? 0) + 1;
    this.state.wrongCounts = wc;
    this.saveState();
  }

  getTotalCorrectAnswers(): number {
    return Object.values(this.state.correctCounts).reduce((sum, v) => sum + (v || 0), 0);
  }

  getWordRecords(): WordRecord[] {
    const wc = this.state.wrongCounts ?? {};
    const list: WordRecord[] = [];
    for (const w of this.words) {
      const correct = this.state.correctCounts[w.id] ?? 0;
      const wrong = wc[w.id] ?? 0;
      if (correct > 0 || wrong > 0) {
        list.push({
          id: w.id,
          en: w.en,
          zh: w.zh,
          lv: w.lv,
          correct,
          wrong,
          mastered: correct >= MASTERY_THRESHOLD,
        });
      }
    }
    list.sort((a, b) => Number(b.mastered) - Number(a.mastered) || b.correct - a.correct || b.wrong - a.wrong);
    return list;
  }

  getLevelMasteryStats(): {
    all: { mastered: number; total: number };
    byLevel: Record<number, { mastered: number; total: number }>;
  } {
    const byLevel: Record<number, { mastered: number; total: number }> = {};
    for (let lv = 1; lv <= 10; lv++) {
      byLevel[lv] = { mastered: 0, total: 0 };
    }
    let allMastered = 0;
    for (const w of this.words) {
      const m = this.isMastered(w.id);
      if (m) allMastered += 1;
      const bucket = byLevel[w.lv];
      if (bucket) {
        bucket.total += 1;
        if (m) bucket.mastered += 1;
      }
    }
    return {
      all: { mastered: allMastered, total: this.words.length },
      byLevel,
    };
  }

  getStats(): {
    totalWords: number;
    masteredTotal: number;
    currentLevel: number;
    levelMastered: number;
    levelTotal: number;
    activePoolSize: number;
  } {
    let masteredTotal = 0;
    let levelMastered = 0;
    let levelTotal = 0;
    for (const w of this.words) {
      const m = this.isMastered(w.id);
      if (m) masteredTotal += 1;
      if (w.lv === this.state.difficulty) {
        levelTotal += 1;
        if (m) levelMastered += 1;
      }
    }
    return {
      totalWords: this.words.length,
      masteredTotal,
      currentLevel: this.state.difficulty,
      levelMastered,
      levelTotal,
      activePoolSize: this.state.activePoolIds.length,
    };
  }

  resetProgress(): void {
    this.state.correctCounts = {};
    this.state.wrongCounts = {};
    this.state.activePoolIds = [];
    this.refillActivePool();
    this.saveState();
  }
}
