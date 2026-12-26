import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const OUT_DIR = join(process.cwd(), 'public', 'assets', 'enemies');

const ENEMIES = [
  {
    id: 'isolde',
    name: '伊索德',
    line: '#1e2430',
    hairMain: '#f3c969',
    hairDark: '#d9a441',
    hairLight: '#fff3cc',
    skin: '#fde8dc',
    skinShadow: '#efc5b1',
    eye: '#2f855a',
    lip: '#e07a5f',
    outfitMain: '#f8fafc',
    outfitSub: '#1f4e43',
    accent: '#eab308',
    faceStyle: 'chic', // 修長美型杏眼 + 紅唇
    hairStyle: 'sideWave',
    headgear: 'earrings',
    outfitStyle: 'collared',
    weaponStyle: 'greatsword',
    bgTheme: ['#f5f0ea', '#e6ddd3', '#2c354d'],
  },
  {
    id: 'kaguya',
    name: '輝夜',
    line: '#231924',
    hairMain: '#e2e8f0',
    hairDark: '#cbd5e1',
    hairLight: '#ffffff',
    skin: '#fff3ee',
    skinShadow: '#f0cec4',
    eye: '#dc2626',
    lip: '#e11d48',
    outfitMain: '#ffffff',
    outfitSub: '#dc2626',
    accent: '#f59e0b',
    faceStyle: 'almond', // 日式冷豔鳳眼
    hairStyle: 'himeCut',
    headgear: 'foxEars',
    outfitStyle: 'miko',
    weaponStyle: 'katana',
    bgTheme: ['#fdf2f2', '#fee2e2', '#450a0a'],
  },
  {
    id: 'lilith',
    name: '莉莉絲',
    line: '#2e1065',
    hairMain: '#3b0764',
    hairDark: '#1e0536',
    hairLight: '#a855f7',
    skin: '#fceef5',
    skinShadow: '#e6c3d6',
    eye: '#c026d3',
    lip: '#be185d',
    outfitMain: '#1e1b2e',
    outfitSub: '#6b21a8',
    accent: '#f43f5e',
    faceStyle: 'chic',
    hairStyle: 'twintails',
    headgear: 'demonHorns',
    outfitStyle: 'gothic',
    weaponStyle: 'scythe',
    bgTheme: ['#faf5ff', '#f3e8ff', '#2e1065'],
  },
  {
    id: 'seraphina',
    name: '塞拉菲娜',
    line: '#1e293b',
    hairMain: '#cbd5e1',
    hairDark: '#94a3b8',
    hairLight: '#f8fafc',
    skin: '#fef4f4',
    skinShadow: '#ead0d0',
    eye: '#0284c7',
    lip: '#f472b6',
    outfitMain: '#1e293b',
    outfitSub: '#f8fafc',
    accent: '#fbbf24',
    faceStyle: 'gentle', // 溫柔圓潤眼 + 微笑
    hairStyle: 'longStraight',
    headgear: 'nunVeil',
    outfitStyle: 'nun',
    weaponStyle: 'staff',
    bgTheme: ['#f1f5f9', '#e2e8f0', '#0f172a'],
  },
  {
    id: 'akane',
    name: '茜',
    line: '#2b1814',
    hairMain: '#fb923c',
    hairDark: '#ea580c',
    hairLight: '#ffedd5',
    skin: '#fbd6bf',
    skinShadow: '#e3ac8e',
    eye: '#d97706',
    lip: '#ef4444',
    outfitMain: '#ef4444',
    outfitSub: '#1e293b',
    accent: '#facc15',
    faceStyle: 'minimal', // 簡筆日系俐落大眼
    hairStyle: 'highPonytail',
    headgear: 'headband',
    outfitStyle: 'fighter',
    weaponStyle: 'gauntlets',
    bgTheme: ['#fff7ed', '#ffedd5', '#7c2d12'],
  },
  {
    id: 'nyx',
    name: '妮克斯',
    line: '#0f172a',
    hairMain: '#2dd4bf',
    hairDark: '#0d9488',
    hairLight: '#ccfbf1',
    skin: '#f8f2ff',
    skinShadow: '#dfd0f2',
    eye: '#0891b2',
    lip: '#f97316',
    outfitMain: '#0f172a',
    outfitSub: '#0d9488',
    accent: '#f97316',
    faceStyle: 'chic',
    hairStyle: 'cyberBob',
    headgear: 'visor',
    outfitStyle: 'collared',
    weaponStyle: 'plasmaBlade',
    bgTheme: ['#f0fdfa', '#ccfbf1', '#134e4a'],
  },
  {
    id: 'meiling',
    name: '美鈴',
    line: '#1c1917',
    hairMain: '#1c1917',
    hairDark: '#09090b',
    hairLight: '#57534e',
    skin: '#fde9dc',
    skinShadow: '#e8c4b0',
    eye: '#b45309',
    lip: '#dc2626',
    outfitMain: '#dc2626',
    outfitSub: '#fde047',
    accent: '#f59e0b',
    faceStyle: 'almond',
    hairStyle: 'odango',
    headgear: 'tassels',
    outfitStyle: 'qipao',
    weaponStyle: 'fan',
    bgTheme: ['#fef2f2', '#fee2e2', '#7f1d1d'],
  },
  {
    id: 'camille',
    name: '卡蜜兒',
    line: '#581c87', // 紫色線稿（參考圖三粉紫插畫風）
    hairMain: '#fbcfe8',
    hairDark: '#f472b6',
    hairLight: '#fdf2f8',
    skin: '#fff5f8',
    skinShadow: '#f0cad9',
    eye: '#9333ea',
    lip: '#ec4899',
    outfitMain: '#fdf2f8',
    outfitSub: '#a7f3d0',
    accent: '#f59e0b',
    faceStyle: 'gentle',
    hairStyle: 'drillCurls',
    headgear: 'roseCrown',
    outfitStyle: 'rococo',
    weaponStyle: 'rapier',
    bgTheme: ['#fdf4ff', '#fae8ff', '#701a75'],
  },
  {
    id: 'freya',
    name: '芙蕾雅',
    line: '#1e3a8a',
    hairMain: '#dbeafe',
    hairDark: '#93c5fd',
    hairLight: '#ffffff',
    skin: '#f8fafc',
    skinShadow: '#d9e3f0',
    eye: '#2563eb',
    lip: '#f43f5e',
    outfitMain: '#1e40af',
    outfitSub: '#e2e8f0',
    accent: '#38bdf8',
    faceStyle: 'chic',
    hairStyle: 'braids',
    headgear: 'valkyrieWings',
    outfitStyle: 'collared',
    weaponStyle: 'spear',
    bgTheme: ['#eff6ff', '#dbeafe', '#1e3a8a'],
  },
  {
    id: 'chloe',
    name: '克洛伊',
    line: '#27272a', // 簡筆插畫風（參考圖二）
    hairMain: '#71717a',
    hairDark: '#52525b',
    hairLight: '#a1a1aa',
    skin: '#ffffff',
    skinShadow: '#e4e4e7',
    eye: '#27272a',
    lip: '#e11d48',
    outfitMain: '#27272a',
    outfitSub: '#ffffff',
    accent: '#ef4444',
    faceStyle: 'minimal',
    hairStyle: 'fluffyBob',
    headgear: 'maidCat',
    outfitStyle: 'maid',
    weaponStyle: 'daggers',
    bgTheme: ['#fafafa', '#f4f4f5', '#27272a'],
  },
];

function makeBg(e) {
  const [c1, c2, c3] = e.bgTheme;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 1066">
  <defs>
    <linearGradient id="bgSky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="${c3}" stop-opacity="0.92"/>
      <stop offset="55%" stop-color="${c2}" stop-opacity="0.45"/>
      <stop offset="100%" stop-color="${c3}" stop-opacity="0.96"/>
    </linearGradient>
  </defs>
  <rect width="600" height="1066" fill="${c3}"/>
  <rect width="600" height="1066" fill="url(#bgSky)"/>
  <circle cx="300" cy="430" r="245" fill="${c1}" opacity="0.16"/>
  <g stroke="${e.accent}" stroke-opacity="0.28" fill="none" stroke-width="2">
    <circle cx="300" cy="430" r="215" stroke-dasharray="12 10"/>
    <circle cx="300" cy="430" r="170"/>
  </g>
  <g stroke="${e.hairLight}" stroke-opacity="0.25" stroke-width="2" stroke-linecap="round">
    <line x1="80" y1="360" x2="120" y2="360"/>
    <line x1="480" y1="360" x2="520" y2="360"/>
    <path d="M110 240 Q135 215 155 190" fill="none"/>
    <path d="M490 240 Q465 215 445 190" fill="none"/>
  </g>
</svg>`;
}

function makeBackHair(e) {
  const L = e.line;
  let shape = '';
  if (e.hairStyle === 'twintails') {
    shape = `
      <path d="M225 182 Q132 215 102 420 Q85 565 122 695 Q172 675 188 550 Q196 390 232 248 Z" fill="${e.hairMain}" stroke="${L}" stroke-width="3.6" stroke-linejoin="round"/>
      <path d="M375 182 Q468 215 498 420 Q515 565 478 695 Q428 675 412 550 Q404 390 368 248 Z" fill="${e.hairMain}" stroke="${L}" stroke-width="3.6" stroke-linejoin="round"/>
      <path d="M142 350 Q125 480 142 610 M458 350 Q475 480 458 610" stroke="${L}" stroke-width="2.2" fill="none" stroke-linecap="round"/>
    `;
  } else if (e.hairStyle === 'drillCurls') {
    shape = `
      <path d="M222 180 Q145 230 155 325 Q120 405 152 485 Q122 575 162 665 Q214 630 202 520 Q222 410 228 260 Z" fill="${e.hairMain}" stroke="${L}" stroke-width="3.4" stroke-linejoin="round"/>
      <path d="M378 180 Q455 230 445 325 Q480 405 448 485 Q478 575 438 665 Q386 630 398 520 Q378 410 372 260 Z" fill="${e.hairMain}" stroke="${L}" stroke-width="3.4" stroke-linejoin="round"/>
      <path d="M156 330 Q182 355 202 325 M152 485 Q178 510 200 485 M444 330 Q418 355 398 325 M448 485 Q422 510 400 485" stroke="${L}" stroke-width="2.4" fill="none" stroke-linecap="round"/>
    `;
  } else if (e.hairStyle === 'highPonytail') {
    shape = `
      <path d="M318 115 Q455 125 492 315 Q518 465 458 595 Q405 535 415 405 Q408 260 335 175 Z" fill="${e.hairMain}" stroke="${L}" stroke-width="3.6" stroke-linejoin="round"/>
      <path d="M432 230 Q462 350 448 510" stroke="${L}" stroke-width="2.4" fill="none" stroke-linecap="round"/>
    `;
  } else if (e.hairStyle === 'cyberBob' || e.hairStyle === 'fluffyBob') {
    shape = `
      <path d="M212 162 Q152 248 164 366 Q228 395 300 382 Q372 395 436 366 Q448 248 388 162 Z" fill="${e.hairMain}" stroke="${L}" stroke-width="3.8" stroke-linejoin="round"/>
      <path d="M180 305 Q194 358 225 368 M420 305 Q406 358 375 368" stroke="${L}" stroke-width="2.4" fill="none" stroke-linecap="round"/>
    `;
  } else if (e.hairStyle === 'sideWave') {
    shape = `
      <path d="M215 152 Q132 235 130 375 Q100 485 142 585 Q185 655 236 670 L358 635 Q435 580 446 435 Q460 250 385 152 Z" fill="${e.hairMain}" stroke="${L}" stroke-width="3.8" stroke-linejoin="round"/>
      <path d="M168 310 Q135 415 162 520 M415 290 Q435 390 405 495" stroke="${e.hairLight}" stroke-width="3.2" fill="none" stroke-linecap="round" opacity="0.7"/>
      <path d="M185 450 Q170 535 205 605" stroke="${L}" stroke-width="2.4" fill="none" stroke-linecap="round"/>
    `;
  } else {
    shape = `
      <path d="M214 152 Q142 240 132 425 Q110 575 142 695 Q205 712 260 675 L340 675 Q395 712 458 695 Q490 575 468 425 Q458 240 386 152 Z" fill="${e.hairMain}" stroke="${L}" stroke-width="3.6" stroke-linejoin="round"/>
      <path d="M172 340 Q158 490 172 630 M428 340 Q442 490 428 630" stroke="${L}" stroke-width="2.2" fill="none" stroke-linecap="round" opacity="0.65"/>
    `;
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 800">
  ${shape}
</svg>`;
}

function makeBodyInner(e) {
  const L = e.line;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 800">
  <!-- 簡筆美型貼身馬甲內衣層（位於 Body 下方，破甲時露出） -->
  <path d="M244 352 Q300 370 356 352 Q378 394 366 438 L234 438 Q222 394 244 352 Z"
        fill="${e.skin}" stroke="${L}" stroke-width="3"/>
  <path d="M252 398 Q274 416 296 402 M348 398 Q326 416 304 402" stroke="${e.skinShadow}" stroke-width="2.4" fill="none" stroke-linecap="round"/>

  <!-- 角色特色上色馬甲 -->
  <path d="M242 406 Q270 388 296 412 Q300 416 304 412 Q330 388 358 406
           Q370 456 352 544 L248 544 Q230 456 242 406 Z"
        fill="${e.outfitSub}" stroke="${L}" stroke-width="3.2" stroke-linejoin="round"/>
  <path d="M244 406 Q270 388 296 412 Q300 416 304 412 Q330 388 356 406"
        stroke="${e.accent}" stroke-width="3.4" fill="none" stroke-linecap="round"/>
  <!-- 簡潔馬甲魚骨與綁帶線條 -->
  <path d="M268 432 L262 540 M332 432 L338 540" stroke="${e.accent}" stroke-width="2" fill="none" opacity="0.75"/>
  <path d="M288 434 L312 452 M312 434 L288 452 M288 462 L312 480 M312 462 L288 480 M288 490 L312 508 M312 490 L288 508"
        stroke="${e.accent}" stroke-width="2.4" stroke-linecap="round"/>
</svg>`;
}

function makeBody(e) {
  const L = e.line;
  let collar = '';
  if (e.outfitStyle === 'collared') {
    collar = `
      <path d="M270 336 L246 378 L286 382 L300 356 L314 382 L354 378 L330 336 Z" fill="${e.outfitMain}" stroke="${L}" stroke-width="3" stroke-linejoin="round"/>
    `;
  } else {
    collar = `
      <path d="M274 318 Q300 332 326 318" stroke="${e.accent}" stroke-width="3.5" fill="none" stroke-linecap="round"/>
      <circle cx="300" cy="336" r="5" fill="${e.accent}" stroke="${L}" stroke-width="2"/>
    `;
  }

  let skirt = '';
  if (e.outfitStyle === 'qipao') {
    skirt = `
      <path d="M246 520 L354 520 L388 718 L314 718 L300 612 L286 718 L212 718 Z" fill="${e.outfitMain}" stroke="${L}" stroke-width="3.4" stroke-linejoin="round"/>
      <path d="M248 524 L220 712 M352 524 L380 712" stroke="${e.accent}" stroke-width="3" stroke-linecap="round"/>
    `;
  } else if (e.outfitStyle === 'fighter') {
    skirt = `
      <path d="M244 532 L356 532 L378 652 L310 652 L300 604 L290 652 L222 652 Z" fill="${e.outfitSub}" stroke="${L}" stroke-width="3.4" stroke-linejoin="round"/>
      <path d="M240 530 Q300 548 360 530" stroke="${e.accent}" stroke-width="5" fill="none" stroke-linecap="round"/>
    `;
  } else {
    skirt = `
      <path d="M244 540 L356 540 L422 718 L178 718 Z" fill="${e.outfitSub}" stroke="${L}" stroke-width="3.4" stroke-linejoin="round"/>
      <path d="M268 545 L242 714 M300 545 L300 714 M332 545 L358 714" stroke="${L}" stroke-width="2" opacity="0.38" stroke-linecap="round"/>
      <path d="M180 710 Q300 726 420 710" stroke="${e.accent}" stroke-width="3.5" fill="none" stroke-linecap="round"/>
    `;
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 800">
  <!-- 纖細頸部與下顎投陰影 -->
  <path d="M280 288 L320 288 L324 344 L276 344 Z" fill="${e.skin}" stroke="${L}" stroke-width="3"/>
  <path d="M281 292 Q300 310 319 292 L319 306 Q300 322 281 306 Z" fill="${e.skinShadow}"/>
  <!-- 柔美女性鎖骨與雙肩 -->
  <path d="M246 340 Q300 368 354 340 L374 392 L226 392 Z" fill="${e.skin}" stroke="${L}" stroke-width="3"/>
  <path d="M268 354 Q288 362 296 356 M332 354 Q312 362 304 356" stroke="${L}" stroke-width="2" fill="none" stroke-linecap="round" opacity="0.45"/>
  <!-- 兩側袖肩與右側自然垂臂 -->
  <path d="M246 342 Q186 352 174 422 L224 440 L254 384 Z" fill="${e.outfitMain}" stroke="${L}" stroke-width="3.2" stroke-linejoin="round"/>
  <path d="M354 342 Q414 352 426 422 L376 440 L346 384 Z" fill="${e.outfitMain}" stroke="${L}" stroke-width="3.2" stroke-linejoin="round"/>
  <path d="M398 434 Q438 504 456 582 L428 594 Q408 524 378 462 Z" fill="${e.skin}" stroke="${L}" stroke-width="3" stroke-linejoin="round"/>
  <!-- 纖細腰身與腰帶 -->
  <path d="M248 488 L352 488 L360 544 L240 544 Z" fill="${e.outfitSub}" stroke="${L}" stroke-width="3.2" stroke-linejoin="round"/>
  <rect x="286" y="528" width="28" height="16" rx="4" fill="${e.accent}" stroke="${L}" stroke-width="2.4"/>
  ${collar}
  ${skirt}
</svg>`;
}

function makeChest(e) {
  const L = e.line;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 800">
  <!-- 簡筆美型上胸服飾 / 胸甲 -->
  <path d="M236 364 Q300 348 364 364 Q414 420 398 494 Q360 532 300 524 Q240 532 202 494 Q186 420 236 364 Z"
        fill="${e.outfitMain}" stroke="${L}" stroke-width="3.4" stroke-linejoin="round"/>
  <!-- 簡潔女性線條胸型輪廓與陰影 -->
  <path d="M218 478 Q258 506 296 476 M382 478 Q342 506 304 476" stroke="${L}" stroke-width="2.4" fill="none" stroke-linecap="round" opacity="0.55"/>
  <path d="M244 376 Q300 402 356 376" stroke="${e.accent}" stroke-width="3.2" fill="none" stroke-linecap="round"/>
  <!-- 胸口簡約徽章 / 鈕扣 -->
  <path d="M300 390 L310 406 L300 422 L290 406 Z" fill="${e.accent}" stroke="${L}" stroke-width="2.2"/>
  <path d="M286 442 Q256 466 238 498 M314 442 Q344 466 362 498" stroke="${L}" stroke-width="2" fill="none" opacity="0.35" stroke-linecap="round"/>
</svg>`;
}

function makeHeadgear(e) {
  const L = e.line;
  switch (e.headgear) {
    case 'foxEars':
      return `
        <path d="M230 166 L202 84 L268 134 Z" fill="${e.hairMain}" stroke="${L}" stroke-width="3.2" stroke-linejoin="round"/>
        <path d="M230 150 L214 102 L254 134 Z" fill="#fda4af"/>
        <path d="M370 166 L398 84 L332 134 Z" fill="${e.hairMain}" stroke="${L}" stroke-width="3.2" stroke-linejoin="round"/>
        <path d="M370 150 L386 102 L346 134 Z" fill="#fda4af"/>
      `;
    case 'demonHorns':
      return `
        <path d="M240 146 Q204 98 226 62 Q246 94 258 136 Z" fill="${e.accent}" stroke="${L}" stroke-width="3" stroke-linejoin="round"/>
        <path d="M360 146 Q396 98 374 62 Q354 94 342 136 Z" fill="${e.accent}" stroke="${L}" stroke-width="3" stroke-linejoin="round"/>
      `;
    case 'nunVeil':
      return `
        <path d="M210 168 Q238 98 300 98 Q362 98 390 168 L408 258 L374 258 L366 154 Q300 130 234 154 L226 258 L192 258 Z" fill="${e.outfitMain}" stroke="${L}" stroke-width="3.2" stroke-linejoin="round"/>
        <path d="M300 106 L300 130 M291 116 L309 116" stroke="${e.accent}" stroke-width="3.5" stroke-linecap="round"/>
      `;
    case 'maidCat':
      return `
        <path d="M220 156 Q300 118 380 156" stroke="${e.outfitSub}" stroke-width="11" fill="none" stroke-linecap="round"/>
        <path d="M220 156 Q300 118 380 156" stroke="${L}" stroke-width="3" fill="none" stroke-linecap="round"/>
        <path d="M236 144 L216 92 L266 128 Z" fill="${e.outfitMain}" stroke="${L}" stroke-width="3" stroke-linejoin="round"/>
        <path d="M364 144 L384 92 L334 128 Z" fill="${e.outfitMain}" stroke="${L}" stroke-width="3" stroke-linejoin="round"/>
      `;
    case 'roseCrown':
      return `
        <circle cx="242" cy="140" r="14" fill="#fb7185" stroke="${L}" stroke-width="2.6"/>
        <circle cx="270" cy="128" r="12" fill="#f43f5e" stroke="${L}" stroke-width="2.6"/>
        <circle cx="358" cy="140" r="14" fill="#fb7185" stroke="${L}" stroke-width="2.6"/>
      `;
    case 'valkyrieWings':
      return `
        <path d="M222 216 L156 150 L188 198 L150 194 L208 232 Z" fill="#f8fafc" stroke="${L}" stroke-width="2.8" stroke-linejoin="round"/>
        <path d="M378 216 L444 150 L412 198 L450 194 L392 232 Z" fill="#f8fafc" stroke="${L}" stroke-width="2.8" stroke-linejoin="round"/>
      `;
    case 'visor':
      return `
        <rect x="238" y="140" width="124" height="20" rx="8" fill="${e.outfitMain}" stroke="${e.accent}" stroke-width="2.8"/>
        <circle cx="262" cy="150" r="4.5" fill="#2dd4bf"/><circle cx="338" cy="150" r="4.5" fill="${e.accent}"/>
      `;
    case 'odango':
      return `
        <circle cx="218" cy="136" r="24" fill="${e.hairMain}" stroke="${L}" stroke-width="3.2"/>
        <circle cx="382" cy="136" r="24" fill="${e.hairMain}" stroke="${L}" stroke-width="3.2"/>
        <path d="M204 160 L198 196 M396 160 L402 196" stroke="${e.accent}" stroke-width="3.5" stroke-linecap="round"/>
      `;
    default:
      return `
        <circle cx="223" cy="272" r="6.5" fill="${e.accent}" stroke="${L}" stroke-width="2.2"/>
        <circle cx="377" cy="272" r="6.5" fill="${e.accent}" stroke="${L}" stroke-width="2.2"/>
      `;
  }
}

function makeHead(e, isHurt) {
  const L = e.line;
  let eyes = '';

  if (isHurt) {
    eyes = `
      <path d="M244 224 L276 236 L244 248" stroke="${L}" stroke-width="4.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M356 224 L324 236 L356 248" stroke="${L}" stroke-width="4.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M242 204 Q262 210 278 216 M358 204 Q338 210 322 216" stroke="${L}" stroke-width="2.8" fill="none" stroke-linecap="round"/>
      <ellipse cx="300" cy="276" rx="7.5" ry="5.5" fill="${e.lip}" stroke="${L}" stroke-width="2.2"/>
    `;
  } else if (e.faceStyle === 'minimal') {
    // 簡筆日系（參考圖二）：乾淨橢圓黑瞳 + 簡潔小鼻 + 紅唇微笑
    eyes = `
      <ellipse cx="264" cy="234" rx="7.5" ry="11.5" fill="${L}"/>
      <circle cx="261" cy="229" r="2.6" fill="#ffffff"/>
      <ellipse cx="336" cy="234" rx="7.5" ry="11.5" fill="${L}"/>
      <circle cx="333" cy="229" r="2.6" fill="#ffffff"/>
      <path d="M246 208 Q264 198 282 209 M354 208 Q336 198 318 209" stroke="${L}" stroke-width="3.2" fill="none" stroke-linecap="round"/>
      <path d="M286 276 Q300 286 314 276" stroke="${e.lip}" stroke-width="4.2" fill="none" stroke-linecap="round"/>
    `;
  } else if (e.faceStyle === 'chic') {
    // 都會美型線條（參考圖一 / 圖三右）：纖長眼線 + 俐落眉 + 優雅紅唇
    eyes = `
      <path d="M240 233 Q262 220 284 233 Q262 246 240 233 Z" fill="#ffffff" stroke="${L}" stroke-width="2.4"/>
      <circle cx="262" cy="233" r="8" fill="${e.eye}"/>
      <circle cx="262" cy="233" r="4" fill="${L}"/>
      <circle cx="259" cy="230" r="2.4" fill="#ffffff"/>
      <path d="M236 232 Q262 217 288 232" stroke="${L}" stroke-width="4" fill="none" stroke-linecap="round"/>

      <path d="M360 233 Q338 220 316 233 Q338 246 360 233 Z" fill="#ffffff" stroke="${L}" stroke-width="2.4"/>
      <circle cx="338" cy="233" r="8" fill="${e.eye}"/>
      <circle cx="338" cy="233" r="4" fill="${L}"/>
      <circle cx="335" cy="230" r="2.4" fill="#ffffff"/>
      <path d="M364 232 Q338 217 312 232" stroke="${L}" stroke-width="4" fill="none" stroke-linecap="round"/>

      <path d="M242 208 Q264 200 284 208 M358 208 Q336 200 316 208" stroke="${L}" stroke-width="3.4" fill="none" stroke-linecap="round"/>
      <path d="M286 276 Q300 283 314 276 Q300 287 286 276 Z" fill="${e.lip}" stroke="${L}" stroke-width="1.6"/>
    `;
  } else if (e.faceStyle === 'almond') {
    // 日式冷豔鳳眼
    eyes = `
      <path d="M240 232 Q264 222 286 236 Q266 247 240 232 Z" fill="#ffffff" stroke="${L}" stroke-width="2.4"/>
      <circle cx="264" cy="235" r="8.5" fill="${e.eye}"/>
      <circle cx="260" cy="231" r="2.8" fill="#ffffff"/>
      <path d="M236 229 Q264 218 289 235" stroke="${L}" stroke-width="4.2" fill="none" stroke-linecap="round"/>

      <path d="M360 232 Q336 222 314 236 Q334 247 360 232 Z" fill="#ffffff" stroke="${L}" stroke-width="2.4"/>
      <circle cx="336" cy="235" r="8.5" fill="${e.eye}"/>
      <circle cx="332" cy="231" r="2.8" fill="#ffffff"/>
      <path d="M364 229 Q336 218 311 235" stroke="${L}" stroke-width="4.2" fill="none" stroke-linecap="round"/>

      <path d="M240 206 L284 214 M360 206 L316 214" stroke="${L}" stroke-width="2.8" fill="none" stroke-linecap="round"/>
      <path d="M290 276 Q300 282 310 276" stroke="${e.lip}" stroke-width="3.2" fill="none" stroke-linecap="round"/>
    `;
  } else {
    // 粉彩溫柔圓眼（參考圖三左）
    eyes = `
      <ellipse cx="263" cy="234" rx="10" ry="12" fill="${e.eye}" stroke="${L}" stroke-width="2.2"/>
      <circle cx="260" cy="229" r="3.2" fill="#ffffff"/>
      <path d="M244 224 Q263 214 282 225" stroke="${L}" stroke-width="3.6" fill="none" stroke-linecap="round"/>

      <ellipse cx="337" cy="234" rx="10" ry="12" fill="${e.eye}" stroke="${L}" stroke-width="2.2"/>
      <circle cx="334" cy="229" r="3.2" fill="#ffffff"/>
      <path d="M356 224 Q337 214 318 225" stroke="${L}" stroke-width="3.6" fill="none" stroke-linecap="round"/>

      <path d="M246 206 Q263 199 280 207 M354 206 Q337 199 320 207" stroke="${L}" stroke-width="2.6" fill="none" stroke-linecap="round"/>
      <path d="M290 276 Q300 283 310 276" stroke="${e.lip}" stroke-width="3.2" fill="none" stroke-linecap="round"/>
    `;
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 800">
  <!-- 簡潔女性耳廓 -->
  <path d="M230 232 Q216 234 218 250 Q220 264 234 260" fill="${e.skin}" stroke="${L}" stroke-width="2.8" stroke-linecap="round"/>
  <path d="M370 232 Q384 234 382 250 Q380 264 366 260" fill="${e.skin}" stroke="${L}" stroke-width="2.8" stroke-linecap="round"/>
  <!-- 乾淨柔美鵝蛋臉輪廓 -->
  <path d="M230 162 Q300 130 370 162 Q376 238 354 274 Q326 302 300 306 Q274 302 246 274 Q224 238 230 162 Z"
        fill="${e.skin}" stroke="${L}" stroke-width="3.4" stroke-linejoin="round"/>
  <!-- 扁平簡潔腮紅圓點（參考圖三） -->
  <circle cx="254" cy="257" r="13" fill="#fda4af" opacity="${isHurt ? 0.65 : 0.42}"/>
  <circle cx="346" cy="257" r="13" fill="#fda4af" opacity="${isHurt ? 0.65 : 0.42}"/>
  <!-- 極簡鼻尖線條 -->
  <path d="M295 256 Q300 261 305 256" stroke="${L}" stroke-width="2.4" fill="none" stroke-linecap="round"/>
  ${eyes}
</svg>`;
}

function makeFrontHair(e) {
  const L = e.line;
  let bangs = '';

  if (e.hairStyle === 'sideWave' || e.hairStyle === 'fluffyBob' || e.hairStyle === 'cyberBob') {
    // 優雅斜分大波浪瀏海（參考圖一 / 圖二）
    bangs = `
      <path d="M214 218 Q210 112 304 110 Q388 112 384 216
               Q362 172 326 154 Q292 192 238 214 Q224 218 214 218 Z"
            fill="${e.hairMain}" stroke="${L}" stroke-width="3.4" stroke-linejoin="round"/>
      <path d="M245 148 Q285 130 328 148" stroke="${e.hairLight}" stroke-width="3" fill="none" stroke-linecap="round" opacity="0.75"/>
      <path d="M225 182 Q212 246 220 302 M375 182 Q388 246 380 302" stroke="${L}" stroke-width="3.2" fill="none" stroke-linecap="round"/>
    `;
  } else if (e.hairStyle === 'himeCut' || e.hairStyle === 'longStraight') {
    // 齊瀏海 + 公主切鬢髮
    bangs = `
      <path d="M220 198 Q224 112 300 112 Q376 112 380 198
               Q350 184 318 192 Q300 170 282 192 Q250 184 220 198 Z"
            fill="${e.hairMain}" stroke="${L}" stroke-width="3.4" stroke-linejoin="round"/>
      <path d="M222 186 L216 320 L236 305 L236 196 Z" fill="${e.hairMain}" stroke="${L}" stroke-width="3" stroke-linejoin="round"/>
      <path d="M378 186 L384 320 L364 305 L364 196 Z" fill="${e.hairMain}" stroke="${L}" stroke-width="3" stroke-linejoin="round"/>
    `;
  } else {
    // 輕盈中分 / 八字自然捲鬢髮（參考圖三）
    bangs = `
      <path d="M216 206 Q218 112 300 112 Q382 112 384 206
               Q354 176 318 164 Q306 184 300 198 Q294 184 282 164 Q246 176 216 206 Z"
            fill="${e.hairMain}" stroke="${L}" stroke-width="3.4" stroke-linejoin="round"/>
      <path d="M222 184 Q202 252 216 332 Q232 294 236 226 Z" fill="${e.hairMain}" stroke="${L}" stroke-width="3" stroke-linejoin="round"/>
      <path d="M378 184 Q398 252 384 332 Q368 294 364 226 Z" fill="${e.hairMain}" stroke="${L}" stroke-width="3" stroke-linejoin="round"/>
    `;
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 800">
  ${bangs}
  ${makeHeadgear(e)}
</svg>`;
}

function makeWeapon(e) {
  const L = e.line;
  let wShape = '';
  switch (e.weaponStyle) {
    case 'katana':
      wShape = `
        <path d="M254 388 Q135 288 22 160 L15 170 Q125 302 238 404 Z" fill="#f8fafc" stroke="${L}" stroke-width="3"/>
        <ellipse cx="254" cy="396" rx="18" ry="8" transform="rotate(42 254 396)" fill="${e.accent}" stroke="${L}" stroke-width="2.4"/>
      `;
      break;
    case 'scythe':
      wShape = `
        <line x1="350" y1="538" x2="90" y2="160" stroke="${L}" stroke-width="9" stroke-linecap="round"/>
        <path d="M105 170 Q185 95 305 175 Q205 170 132 225 Z" fill="${e.accent}" stroke="${L}" stroke-width="3"/>
      `;
      break;
    case 'staff':
      wShape = `
        <line x1="278" y1="538" x2="115" y2="165" stroke="${e.accent}" stroke-width="8" stroke-linecap="round"/>
        <circle cx="108" cy="150" r="22" fill="none" stroke="${L}" stroke-width="3.6"/>
        <circle cx="108" cy="150" r="9" fill="${e.eye}"/>
      `;
      break;
    case 'fan':
      wShape = `
        <path d="M262 398 L168 218 Q68 255 56 365 Z" fill="${e.outfitMain}" stroke="${L}" stroke-width="3.2" stroke-linejoin="round"/>
        <line x1="262" y1="398" x2="128" y2="254" stroke="${e.accent}" stroke-width="2.4"/>
        <line x1="262" y1="398" x2="88" y2="305" stroke="${e.accent}" stroke-width="2.4"/>
      `;
      break;
    case 'plasmaBlade':
      wShape = `
        <path d="M254 388 L28 180 L12 200 L232 414 Z" fill="${e.hairMain}" stroke="${L}" stroke-width="3"/>
        <path d="M242 400 L24 192" stroke="#ffffff" stroke-width="3"/>
      `;
      break;
    default:
      wShape = `
        <path d="M254 388 L28 180 L14 198 L232 412 Z" fill="#f1f5f9" stroke="${L}" stroke-width="3.2" stroke-linejoin="round"/>
        <path d="M292 342 Q258 378 215 426 L228 438 Q268 394 304 354 Z" fill="${e.accent}" stroke="${L}" stroke-width="2.8"/>
      `;
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 800">
  ${wShape}
  <!-- 左側手肘 (195, 480 為旋轉支點)、前臂與袖口 -->
  <path d="M198 424 Q168 486 202 518 Q228 532 256 490 Q276 456 286 422 L252 404 Q236 442 218 468 Q206 478 212 454 Z"
        fill="${e.skin}" stroke="${L}" stroke-width="3" stroke-linejoin="round"/>
  <path d="M292 412 L248 392 L236 418 L280 438 Z" fill="${e.outfitSub}" stroke="${L}" stroke-width="2.8"/>
  <ellipse cx="268" cy="400" rx="17" ry="14" transform="rotate(32 268 400)" fill="${e.skin}" stroke="${L}" stroke-width="2.8"/>
</svg>`;
}

for (const e of ENEMIES) {
  const dir = join(OUT_DIR, e.id);
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, 'bg.svg'), makeBg(e), 'utf8');
  writeFileSync(join(dir, 'backHair.svg'), makeBackHair(e), 'utf8');
  writeFileSync(join(dir, 'body.svg'), makeBody(e), 'utf8');
  writeFileSync(join(dir, 'bodyInner.svg'), makeBodyInner(e), 'utf8');
  writeFileSync(join(dir, 'chest.svg'), makeChest(e), 'utf8');
  writeFileSync(join(dir, 'headNormal.svg'), makeHead(e, false), 'utf8');
  writeFileSync(join(dir, 'headHurt.svg'), makeHead(e, true), 'utf8');
  writeFileSync(join(dir, 'frontHair.svg'), makeFrontHair(e), 'utf8');
  writeFileSync(join(dir, 'weapon.svg'), makeWeapon(e), 'utf8');
}

console.log(`Generated ${ENEMIES.length} enemy CG sets (${ENEMIES.length * 9} SVG files).`);
