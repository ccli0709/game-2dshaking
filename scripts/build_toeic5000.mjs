import fs from 'node:fs';
import path from 'node:path';

const rawPath = path.resolve('scripts/raw_toeic_words.json');
const outPath = path.resolve('public/assets/vocab/toeic5000.json');

const raw = JSON.parse(fs.readFileSync(rawPath, 'utf8'));

function cleanZh(zh) {
  if (!zh) return '';
  // Remove parenthetical notes like （…） or (...)
  let s = zh.replace(/（[^）]*）/g, '').replace(/\([^)]*\)/g, '').trim();
  // Take first sense if separated by ； or ;
  const parts = s.split(/[；;]/).map((p) => p.trim()).filter(Boolean);
  if (parts.length > 0) {
    s = parts[0];
  }
  // If still long and has 、, take first 2 items max
  if (s.length > 8 && s.includes('、')) {
    s = s.split('、').slice(0, 2).join('、');
  }
  return s.slice(0, 12);
}

// Deduplicate by lowercase English word
const seen = new Set();
const unique = [];
for (const item of raw) {
  const en = String(item.word || '').trim();
  if (!en || en.length < 2) continue;
  const key = en.toLowerCase();
  if (seen.has(key)) continue;
  seen.add(key);

  const zh = cleanZh(String(item.zh || '').trim());
  if (!zh) continue;

  const baseLevel = Number(item.level) || 600;
  const setNum = Number(item.set) || 1;
  unique.push({
    en,
    zh,
    pos: String(item.pos || 'n.').trim(),
    baseLevel,
    setNum,
  });
}

// Sort by difficulty: baseLevel -> setNum -> word length
unique.sort((a, b) => {
  if (a.baseLevel !== b.baseLevel) return a.baseLevel - b.baseLevel;
  if (a.setNum !== b.setNum) return a.setNum - b.setNum;
  return a.en.length - b.en.length;
});

// Pick 5000 words evenly across the sorted list so all 10 levels have a smooth progression
const TARGET = 5000;
const selected = [];
if (unique.length <= TARGET) {
  selected.push(...unique);
} else {
  const step = unique.length / TARGET;
  for (let i = 0; i < TARGET; i++) {
    selected.push(unique[Math.floor(i * step)]);
  }
}

// Assign 10 difficulty levels (1..10), 500 words each
const perLevel = Math.ceil(selected.length / 10);
const output = selected.map((w, idx) => ({
  id: idx + 1,
  en: w.en,
  zh: w.zh,
  pos: w.pos,
  lv: Math.min(10, Math.floor(idx / perLevel) + 1),
}));

fs.mkdirSync(path.dirname(outPath), { recursive: true });
fs.writeFileSync(outPath, JSON.stringify(output), 'utf8');

const levelCounts = {};
for (const w of output) {
  levelCounts[w.lv] = (levelCounts[w.lv] || 0) + 1;
}
console.log(`Generated ${output.length} words -> ${outPath}`);
console.log('Level counts:', levelCounts);
console.log('Sample L1:', output[0], 'Sample L10:', output[output.length - 1]);
