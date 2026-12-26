import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const OUT_DIR = join(process.cwd(), 'public', 'assets', 'enemies');

const ENEMIES = [
  {
    id: 'isolde',
    name: '伊索德',
    hairMain: '#f5cc66',
    hairDark: '#b97d22',
    hairLight: '#fff3c4',
    skin: '#fde4d6',
    skinShadow: '#f2bfa8',
    eye: '#22c55e',
    eyeDark: '#14532d',
    outfitMain: '#f8fafc',
    outfitSub: '#1b4d3e',
    accent: '#eab308',
    hairStyle: 'longWave',
    headgear: 'earrings',
    outfitStyle: 'knight',
    weaponStyle: 'greatsword',
    bgTheme: ['#3b2654', '#6b4c7a', '#2c354d'],
  },
  {
    id: 'kaguya',
    name: '輝夜',
    hairMain: '#e2e8f0',
    hairDark: '#94a3b8',
    hairLight: '#ffffff',
    skin: '#fff1eb',
    skinShadow: '#f3c8be',
    eye: '#ef4444',
    eyeDark: '#7f1d1d',
    outfitMain: '#ffffff',
    outfitSub: '#dc2626',
    accent: '#f59e0b',
    hairStyle: 'himeCut',
    headgear: 'foxEars',
    outfitStyle: 'miko',
    weaponStyle: 'katana',
    bgTheme: ['#2a0a18', '#7f1d1d', '#1e1b4b'],
  },
  {
    id: 'lilith',
    name: '莉莉絲',
    hairMain: '#3b0764',
    hairDark: '#17032b',
    hairLight: '#c084fc',
    skin: '#fbe8ef',
    skinShadow: '#e6b8cc',
    eye: '#d946ef',
    eyeDark: '#701a75',
    outfitMain: '#18181b',
    outfitSub: '#581c87',
    accent: '#f43f5e',
    hairStyle: 'twintails',
    headgear: 'demonHorns',
    outfitStyle: 'gothic',
    weaponStyle: 'scythe',
    bgTheme: ['#1a0626', '#4c1d95', '#09090b'],
  },
  {
    id: 'seraphina',
    name: '塞拉菲娜',
    hairMain: '#cbd5e1',
    hairDark: '#64748b',
    hairLight: '#f8fafc',
    skin: '#fef2f2',
    skinShadow: '#ecc6c6',
    eye: '#38bdf8',
    eyeDark: '#0369a1',
    outfitMain: '#1e293b',
    outfitSub: '#f8fafc',
    accent: '#fbbf24',
    hairStyle: 'longStraight',
    headgear: 'nunVeil',
    outfitStyle: 'nun',
    weaponStyle: 'staff',
    bgTheme: ['#0f172a', '#1e3a8a', '#312e81'],
  },
  {
    id: 'akane',
    name: '茜',
    hairMain: '#f97316',
    hairDark: '#9a3412',
    hairLight: '#fed7aa',
    skin: '#f6c8ad',
    skinShadow: '#df9d7a',
    eye: '#facc15',
    eyeDark: '#a16207',
    outfitMain: '#dc2626',
    outfitSub: '#18181b',
    accent: '#facc15',
    hairStyle: 'highPonytail',
    headgear: 'headband',
    outfitStyle: 'fighter',
    weaponStyle: 'gauntlets',
    bgTheme: ['#431407', '#9a3412', '#1c1917'],
  },
  {
    id: 'nyx',
    name: '妮克斯',
    hairMain: '#06b6d4',
    hairDark: '#164e63',
    hairLight: '#a5f3fc',
    skin: '#f5ebff',
    skinShadow: '#d8c2f0',
    eye: '#22d3ee',
    eyeDark: '#0e7490',
    outfitMain: '#09090b',
    outfitSub: '#0891b2',
    accent: '#ec4899',
    hairStyle: 'cyberBob',
    headgear: 'visor',
    outfitStyle: 'cyber',
    weaponStyle: 'plasmaBlade',
    bgTheme: ['#042f2e', '#115e59', '#09090b'],
  },
  {
    id: 'meiling',
    name: '美鈴',
    hairMain: '#1e293b',
    hairDark: '#020617',
    hairLight: '#64748b',
    skin: '#fde6d8',
    skinShadow: '#e8bea8',
    eye: '#f59e0b',
    eyeDark: '#92400e',
    outfitMain: '#b91c1c',
    outfitSub: '#fbbf24',
    accent: '#fde047',
    hairStyle: 'odango',
    headgear: 'tassels',
    outfitStyle: 'qipao',
    weaponStyle: 'fan',
    bgTheme: ['#450a0a', '#7f1d1d', '#292524'],
  },
  {
    id: 'camille',
    name: '卡蜜兒',
    hairMain: '#f9a8d4',
    hairDark: '#be185d',
    hairLight: '#fce7f3',
    skin: '#fff0f5',
    skinShadow: '#ecc0d2',
    eye: '#f43f5e',
    eyeDark: '#881337',
    outfitMain: '#fdf2f8',
    outfitSub: '#db2777',
    accent: '#f59e0b',
    hairStyle: 'drillCurls',
    headgear: 'roseCrown',
    outfitStyle: 'rococo',
    weaponStyle: 'rapier',
    bgTheme: ['#500724', '#831843', '#3b0764'],
  },
  {
    id: 'freya',
    name: '芙蕾雅',
    hairMain: '#dbeafe',
    hairDark: '#60a5fa',
    hairLight: '#ffffff',
    skin: '#f8fafc',
    skinShadow: '#d8e2ef',
    eye: '#60a5fa',
    eyeDark: '#1d4ed8',
    outfitMain: '#1e3a8a',
    outfitSub: '#e2e8f0',
    accent: '#38bdf8',
    hairStyle: 'braids',
    headgear: 'valkyrieWings',
    outfitStyle: 'valkyrie',
    weaponStyle: 'spear',
    bgTheme: ['#0c4a6e', '#1e40af', '#0f172a'],
  },
  {
    id: 'chloe',
    name: '克洛伊',
    hairMain: '#78350f',
    hairDark: '#451a03',
    hairLight: '#d97706',
    skin: '#fde2d2',
    skinShadow: '#e6b89e',
    eye: '#a855f7',
    eyeDark: '#581c87',
    outfitMain: '#18181b',
    outfitSub: '#ffffff',
    accent: '#f472b6',
    hairStyle: 'fluffyBob',
    headgear: 'maidCat',
    outfitStyle: 'maid',
    weaponStyle: 'daggers',
    bgTheme: ['#27272a', '#3f3f46', '#18181b'],
  },
];

const LINE = '#2b1814';

function makeBg(e) {
  const [c1, c2, c3] = e.bgTheme;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 1066">
  <defs>
    <linearGradient id="bgSky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="${c1}"/>
      <stop offset="55%" stop-color="${c2}"/>
      <stop offset="100%" stop-color="${c3}"/>
    </linearGradient>
    <radialGradient id="halo" cx="50%" cy="42%" r="52%">
      <stop offset="0%" stop-color="${e.accent}" stop-opacity="0.38"/>
      <stop offset="65%" stop-color="${e.hairLight}" stop-opacity="0.1"/>
      <stop offset="100%" stop-color="${c2}" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="600" height="1066" fill="url(#bgSky)"/>
  <circle cx="300" cy="440" r="310" fill="url(#halo)"/>
  <g stroke="${e.accent}" stroke-opacity="0.22" fill="none" stroke-width="1.8">
    <circle cx="300" cy="440" r="230" stroke-dasharray="14 8"/>
    <circle cx="300" cy="440" r="185"/>
    <polygon points="300,210 495,555 105,555"/>
    <polygon points="300,665 495,320 105,320" stroke-opacity="0.12"/>
  </g>
  <path d="M0 800 L160 640 L340 750 L490 610 L600 720 L600 1066 L0 1066 Z" fill="${c3}" opacity="0.72"/>
  <path d="M0 880 L230 740 L430 840 L600 720 L600 1066 L0 1066 Z" fill="#09060e" opacity="0.58"/>
  <g fill="${e.hairLight}" opacity="0.45">
    <circle cx="85" cy="180" r="3.5"/><circle cx="515" cy="210" r="4.5"/>
    <circle cx="140" cy="340" r="2.8"/><circle cx="470" cy="360" r="3.5"/>
    <circle cx="95" cy="610" r="3.5"/><circle cx="520" cy="590" r="2.8"/>
  </g>
</svg>`;
}

function makeBackHair(e) {
  let shape = '';
  if (e.hairStyle === 'twintails') {
    shape = `
      <path d="M214 172 Q115 208 78 430 Q52 595 96 742 Q152 722 174 590 Q186 420 226 250 Z" fill="url(#hg)" stroke="${LINE}" stroke-width="2.8"/>
      <path d="M386 172 Q485 208 522 430 Q548 595 504 742 Q448 722 426 590 Q414 420 374 250 Z" fill="url(#hg)" stroke="${LINE}" stroke-width="2.8"/>
      <path d="M215 162 Q170 250 185 370 L415 370 Q430 250 385 162 Z" fill="url(#hgDark)"/>
    `;
  } else if (e.hairStyle === 'drillCurls') {
    shape = `
      <path d="M215 172 Q132 225 138 338 Q102 420 135 512 Q98 605 148 710 Q208 665 196 542 Q222 420 226 268 Z" fill="url(#hg)" stroke="${LINE}" stroke-width="2.8"/>
      <path d="M385 172 Q468 225 462 338 Q498 420 465 512 Q502 605 452 710 Q392 665 404 542 Q378 420 374 268 Z" fill="url(#hg)" stroke="${LINE}" stroke-width="2.8"/>
      <path d="M148 345 Q172 375 192 348 M140 495 Q168 525 195 495 M452 345 Q428 375 408 348 M460 495 Q432 525 405 495" stroke="${e.hairDark}" stroke-width="2.5" fill="none" opacity="0.6"/>
    `;
  } else if (e.hairStyle === 'highPonytail') {
    shape = `
      <path d="M322 108 Q472 115 518 312 Q552 485 486 642 Q418 575 424 432 Q414 268 338 175 Z" fill="url(#hg)" stroke="${LINE}" stroke-width="2.8"/>
      <path d="M212 162 Q178 245 192 345 L408 345 Q422 245 388 162 Z" fill="url(#hgDark)"/>
    `;
  } else if (e.hairStyle === 'cyberBob' || e.hairStyle === 'fluffyBob') {
    shape = `
      <path d="M204 156 Q140 248 152 378 Q225 412 300 396 Q375 412 448 378 Q460 248 396 156 Z" fill="url(#hg)" stroke="${LINE}" stroke-width="2.8"/>
      <path d="M168 320 Q186 385 215 388 M432 320 Q414 385 385 388" stroke="${e.hairDark}" stroke-width="2.4" fill="none" opacity="0.5"/>
    `;
  } else {
    shape = `
      <path d="M205 148 Q128 245 112 435 Q82 605 118 752 Q192 770 255 718 L345 718 Q408 770 482 752 Q518 605 488 435 Q472 245 395 148 Z" fill="url(#hg)" stroke="${LINE}" stroke-width="2.8"/>
      <path d="M148 380 Q135 530 148 690 M452 380 Q465 530 452 690" stroke="${e.hairDark}" stroke-width="2.6" fill="none" opacity="0.45"/>
    `;
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 800">
  <defs>
    <linearGradient id="hg" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="${e.hairLight}"/>
      <stop offset="32%" stop-color="${e.hairMain}"/>
      <stop offset="100%" stop-color="${e.hairDark}"/>
    </linearGradient>
    <linearGradient id="hgDark" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="${e.hairMain}"/>
      <stop offset="100%" stop-color="${e.hairDark}"/>
    </linearGradient>
  </defs>
  ${shape}
  <path d="M162 320 Q142 465 152 605 M438 320 Q458 465 448 605" stroke="${e.hairLight}" stroke-width="3.2" fill="none" opacity="0.42" stroke-linecap="round"/>
</svg>`;
}

function makeBody(e) {
  let skirt = '';
  if (e.outfitStyle === 'qipao') {
    skirt = `
      <path d="M240 518 L360 518 L398 725 L318 725 L300 612 L282 725 L202 725 Z" fill="${e.outfitMain}" stroke="${LINE}" stroke-width="2.8"/>
      <path d="M242 522 L212 720 M358 522 L388 720" stroke="${e.accent}" stroke-width="3.5"/>
    `;
  } else if (e.outfitStyle === 'fighter') {
    skirt = `
      <path d="M240 532 L360 532 L384 655 L312 655 L300 602 L288 655 L216 655 Z" fill="${e.outfitSub}" stroke="${LINE}" stroke-width="2.8"/>
      <path d="M232 528 Q300 554 368 528 L364 552 Q300 578 236 552 Z" fill="${e.accent}" stroke="${LINE}" stroke-width="2.2"/>
    `;
  } else {
    skirt = `
      <path d="M240 542 L360 542 L438 725 L162 725 Z" fill="${e.outfitSub}" stroke="${LINE}" stroke-width="2.8"/>
      <path d="M258 548 L228 722 M286 548 L276 722 M314 548 L324 722 M342 548 L372 722" stroke="#09060e" stroke-width="2" opacity="0.35"/>
      <path d="M162 724 Q198 706 234 724 Q270 706 300 724 Q330 706 366 724 Q402 706 438 724" fill="none" stroke="${e.accent}" stroke-width="3.5"/>
      <path d="M236 526 L168 566 L158 658 L250 628 Z" fill="${e.outfitMain}" stroke="${LINE}" stroke-width="2.8"/>
      <path d="M364 526 L432 566 L442 658 L350 628 Z" fill="${e.outfitMain}" stroke="${LINE}" stroke-width="2.8"/>
    `;
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 800">
  <defs>
    <linearGradient id="bodyG" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${e.outfitMain}"/>
      <stop offset="100%" stop-color="${e.outfitSub}"/>
    </linearGradient>
    <linearGradient id="skinG" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="${e.skinShadow}"/>
      <stop offset="45%" stop-color="${e.skin}"/>
      <stop offset="100%" stop-color="${e.skin}"/>
    </linearGradient>
  </defs>
  <!-- 脖子與鎖骨 -->
  <path d="M278 286 L322 286 L326 344 L274 344 Z" fill="url(#skinG)" stroke="${LINE}" stroke-width="2.4"/>
  <path d="M244 338 Q300 374 356 338 L374 392 L226 392 Z" fill="${e.skin}" stroke="${LINE}" stroke-width="2.4"/>
  <path d="M262 352 Q284 362 296 355 M338 352 Q316 362 304 355" stroke="${e.skinShadow}" stroke-width="2.2" fill="none" stroke-linecap="round"/>
  <!-- 頸圈/領飾 -->
  <path d="M272 318 Q300 332 328 318 L325 330 Q300 344 275 330 Z" fill="${e.accent}" stroke="${LINE}" stroke-width="2"/>
  <circle cx="300" cy="336" r="5" fill="${e.eye}" stroke="${LINE}" stroke-width="1.6"/>
  <!-- 雙肩與手臂 -->
  <path d="M244 340 Q176 348 162 422 L218 444 L252 382 Z" fill="url(#bodyG)" stroke="${LINE}" stroke-width="2.8"/>
  <path d="M356 340 Q424 348 438 422 L382 444 L348 382 Z" fill="url(#bodyG)" stroke="${LINE}" stroke-width="2.8"/>
  <path d="M408 435 Q452 510 475 590 L442 604 Q416 532 384 466 Z" fill="${e.skin}" stroke="${LINE}" stroke-width="2.6"/>
  <!-- 束腰 -->
  <path d="M245 488 L355 488 L364 548 L236 548 Z" fill="${e.outfitSub}" stroke="${LINE}" stroke-width="2.6"/>
  <path d="M270 492 L262 544 M330 492 L338 544" stroke="${e.accent}" stroke-width="2" opacity="0.7"/>
  <circle cx="300" cy="538" r="9" fill="${e.accent}" stroke="${LINE}" stroke-width="2"/>
  ${skirt}
</svg>`;
}

function makeBodyInner(e) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 800">
  <defs>
    <linearGradient id="corsetG" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${e.outfitMain}"/>
      <stop offset="55%" stop-color="${e.outfitSub}"/>
      <stop offset="100%" stop-color="${e.outfitSub}"/>
    </linearGradient>
    <radialGradient id="bustSkin" cx="50%" cy="35%" r="65%">
      <stop offset="0%" stop-color="${e.skin}"/>
      <stop offset="100%" stop-color="${e.skinShadow}"/>
    </radialGradient>
  </defs>
  <!-- 破甲後露出的雙肩、鎖骨與上胸肌膚 -->
  <path d="M236 356 Q300 374 364 356 Q388 395 376 440 L224 440 Q212 395 236 356 Z"
        fill="url(#bustSkin)" stroke="${LINE}" stroke-width="2.4"/>
  <!-- 立體胸型陰影與微紅暈 -->
  <path d="M244 402 Q268 424 296 408 M356 402 Q332 424 304 408" stroke="${e.skinShadow}" stroke-width="2.4" fill="none" stroke-linecap="round"/>
  <ellipse cx="268" cy="396" rx="18" ry="10" fill="#fb7185" opacity="0.24"/>
  <ellipse cx="332" cy="396" rx="18" ry="10" fill="#fb7185" opacity="0.24"/>

  <!-- 角色專屬配色馬甲（Corset / Bustier） -->
  <path d="M234 408 Q266 386 296 414 Q300 418 304 414 Q334 386 366 408
           Q380 456 358 548 L242 548 Q220 456 234 408 Z"
        fill="url(#corsetG)" stroke="${LINE}" stroke-width="2.8"/>

  <!-- 馬甲上緣蕾絲飾邊與立體高光 -->
  <path d="M236 408 Q266 386 296 414 Q300 418 304 414 Q334 386 364 408"
        stroke="${e.accent}" stroke-width="3.6" fill="none" stroke-linecap="round"/>
  <ellipse cx="265" cy="428" rx="22" ry="12" fill="#ffffff" opacity="0.25" transform="rotate(-14 265 428)"/>
  <ellipse cx="335" cy="428" rx="22" ry="12" fill="#ffffff" opacity="0.25" transform="rotate(14 335 428)"/>

  <!-- 馬甲塑身魚骨線與中央交叉綁帶 -->
  <path d="M262 436 L256 544 M338 436 L344 544" stroke="${e.accent}" stroke-width="2" opacity="0.72"/>
  <path d="M286 432 L314 452 M314 432 L286 452 M286 458 L314 478 M314 458 L286 478 M286 484 L314 504 M314 484 L286 504"
        stroke="${e.accent}" stroke-width="2.4" stroke-linecap="round"/>
  <!-- 中央小蝴蝶結 -->
  <path d="M300 420 L289 414 L289 426 Z M300 420 L311 414 L311 426 Z" fill="${e.accent}" stroke="${LINE}" stroke-width="1.5"/>
</svg>`;
}

function makeChest(e) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 800">
  <defs>
    <radialGradient id="cgL" cx="38%" cy="32%" r="65%">
      <stop offset="0%" stop-color="#ffffff" stop-opacity="0.95"/>
      <stop offset="42%" stop-color="${e.outfitMain}"/>
      <stop offset="100%" stop-color="${e.outfitSub}"/>
    </radialGradient>
    <radialGradient id="cgR" cx="62%" cy="32%" r="65%">
      <stop offset="0%" stop-color="#ffffff" stop-opacity="0.95"/>
      <stop offset="42%" stop-color="${e.outfitMain}"/>
      <stop offset="100%" stop-color="${e.outfitSub}"/>
    </radialGradient>
  </defs>
  <!-- 雙側立體胸甲/服飾 -->
  <path d="M226 364 Q300 344 374 364 Q436 424 414 502 Q370 546 300 534 Q230 546 186 502 Q164 424 226 364 Z"
        fill="url(#cgL)" stroke="${LINE}" stroke-width="2.8"/>
  <path d="M300 356 Q344 358 374 364 Q436 424 414 502 Q370 546 300 534 Z"
        fill="url(#cgR)" opacity="0.7"/>
  <!-- 立體高光與下緣陰影 -->
  <ellipse cx="250" cy="425" rx="34" ry="20" fill="#ffffff" opacity="0.34" transform="rotate(-18 250 425)"/>
  <ellipse cx="350" cy="425" rx="34" ry="20" fill="#ffffff" opacity="0.34" transform="rotate(18 350 425)"/>
  <path d="M208 490 Q254 520 296 488 M392 490 Q346 520 304 488" stroke="${LINE}" stroke-width="2.2" fill="none" opacity="0.45" stroke-linecap="round"/>
  <!-- 專屬徽章與蕾絲飾邊 -->
  <path d="M236 374 Q300 406 364 374" stroke="${e.accent}" stroke-width="3.2" fill="none" stroke-linecap="round"/>
  <path d="M300 388 L312 406 L300 428 L288 406 Z" fill="${e.eye}" stroke="${e.accent}" stroke-width="2.2"/>
  <path d="M286 444 Q248 470 226 510 M314 444 Q352 470 374 510" stroke="${e.accent}" stroke-width="2.2" fill="none" opacity="0.85"/>
</svg>`;
}

function makeHeadgear(e) {
  switch (e.headgear) {
    case 'foxEars':
      return `
        <path d="M225 162 L192 72 L268 128 Z" fill="${e.hairMain}" stroke="${LINE}" stroke-width="2.8"/>
        <path d="M224 148 L205 94 L252 128 Z" fill="#fda4af"/>
        <path d="M375 162 L408 72 L332 128 Z" fill="${e.hairMain}" stroke="${LINE}" stroke-width="2.8"/>
        <path d="M376 148 L395 94 L348 128 Z" fill="#fda4af"/>
      `;
    case 'demonHorns':
      return `
        <path d="M238 142 Q198 92 222 52 Q244 88 258 132 Z" fill="#7f1d1d" stroke="${LINE}" stroke-width="2.6"/>
        <path d="M362 142 Q402 92 378 52 Q356 88 342 132 Z" fill="#7f1d1d" stroke="${LINE}" stroke-width="2.6"/>
      `;
    case 'nunVeil':
      return `
        <path d="M204 166 Q234 88 300 88 Q366 88 396 166 L416 262 L378 262 L368 150 Q300 124 232 150 L222 262 L184 262 Z" fill="${e.outfitMain}" stroke="${LINE}" stroke-width="2.6"/>
        <path d="M300 98 L300 126 M290 110 L310 110" stroke="${e.accent}" stroke-width="3.6" stroke-linecap="round"/>
      `;
    case 'maidCat':
      return `
        <path d="M214 152 Q300 112 386 152" stroke="#ffffff" stroke-width="13" fill="none" stroke-linecap="round"/>
        <path d="M214 152 Q300 112 386 152" stroke="${e.accent}" stroke-width="3" fill="none" stroke-dasharray="6 6"/>
        <path d="M232 140 L210 82 L265 124 Z" fill="#18181b" stroke="${LINE}" stroke-width="2.6"/>
        <path d="M368 140 L390 82 L335 124 Z" fill="#18181b" stroke="${LINE}" stroke-width="2.6"/>
      `;
    case 'roseCrown':
      return `
        <circle cx="240" cy="134" r="15" fill="#e11d48" stroke="${LINE}" stroke-width="2.2"/>
        <circle cx="268" cy="122" r="13" fill="#fb7185" stroke="${LINE}" stroke-width="2.2"/>
        <circle cx="360" cy="134" r="15" fill="#e11d48" stroke="${LINE}" stroke-width="2.2"/>
      `;
    case 'valkyrieWings':
      return `
        <path d="M218 218 L148 146 L184 198 L144 194 L205 234 Z" fill="#f8fafc" stroke="${LINE}" stroke-width="2.4"/>
        <path d="M382 218 L452 146 L416 198 L456 194 L395 234 Z" fill="#f8fafc" stroke="${LINE}" stroke-width="2.4"/>
      `;
    case 'visor':
      return `
        <rect x="234" y="136" width="132" height="22" rx="8" fill="#0f172a" stroke="${e.accent}" stroke-width="2.6"/>
        <circle cx="260" cy="147" r="5.5" fill="#22d3ee"/><circle cx="340" cy="147" r="5.5" fill="#ec4899"/>
      `;
    case 'odango':
      return `
        <circle cx="215" cy="130" r="27" fill="${e.hairMain}" stroke="${LINE}" stroke-width="2.8"/>
        <circle cx="385" cy="130" r="27" fill="${e.hairMain}" stroke="${LINE}" stroke-width="2.8"/>
        <path d="M202 154 L196 194 M398 154 L404 194" stroke="${e.accent}" stroke-width="3.6" stroke-linecap="round"/>
      `;
    default:
      return `
        <path d="M222 268 L216 288 L222 298 L228 288 Z" fill="${e.eye}" stroke="${LINE}" stroke-width="1.8"/>
        <path d="M378 268 L372 288 L378 298 L384 288 Z" fill="${e.eye}" stroke="${LINE}" stroke-width="1.8"/>
      `;
  }
}

function makeHead(e, isHurt) {
  const eyes = isHurt
    ? `
      <!-- 受擊緊閉雙眼與雙眼皮 -->
      <path d="M242 222 L279 237 L242 250" stroke="${LINE}" stroke-width="4.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M358 222 L321 237 L358 250" stroke="${LINE}" stroke-width="4.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M238 202 Q260 206 280 214 M362 202 Q340 206 320 214" stroke="${LINE}" stroke-width="2.6" fill="none" stroke-linecap="round"/>
      <!-- 可愛驚訝/微張小嘴 -->
      <ellipse cx="300" cy="278" rx="8" ry="6.5" fill="#fb7185" stroke="${LINE}" stroke-width="2.2"/>
    `
    : `
      <!-- 雙眼皮摺痕 (參考圖經典日系風格) -->
      <path d="M241 209 Q262 199 282 211" stroke="${LINE}" stroke-width="1.6" fill="none" stroke-linecap="round" opacity="0.72"/>
      <path d="M359 209 Q338 199 318 211" stroke="${LINE}" stroke-width="1.6" fill="none" stroke-linecap="round" opacity="0.72"/>

      <!-- 左眼：圓潤大眼白 + 漸層大虹膜 + 雙高光 -->
      <path d="M239 225 Q261 209 284 226 Q283 254 262 256 Q240 254 239 225 Z" fill="#ffffff" stroke="${LINE}" stroke-width="1.6"/>
      <ellipse cx="262" cy="235" rx="13" ry="17" fill="url(#eyeG)"/>
      <ellipse cx="262" cy="242" rx="10" ry="7" fill="${e.eye}" opacity="0.45"/>
      <ellipse cx="262" cy="235" rx="5.5" ry="7" fill="${e.eyeDark}"/>
      <circle cx="256" cy="227" r="4.8" fill="#ffffff"/>
      <circle cx="269" cy="244" r="2.2" fill="#ffffff"/>
      <path d="M237 224 Q261 207 286 226" stroke="${LINE}" stroke-width="4.8" fill="none" stroke-linecap="round"/>
      <path d="M246 254 Q262 258 278 253" stroke="${LINE}" stroke-width="1.6" fill="none" stroke-linecap="round" opacity="0.55"/>

      <!-- 右眼：圓潤大眼白 + 漸層大虹膜 + 雙高光 -->
      <path d="M361 225 Q339 209 316 226 Q317 254 338 256 Q360 254 361 225 Z" fill="#ffffff" stroke="${LINE}" stroke-width="1.6"/>
      <ellipse cx="338" cy="235" rx="13" ry="17" fill="url(#eyeG)"/>
      <ellipse cx="338" cy="242" rx="10" ry="7" fill="${e.eye}" opacity="0.45"/>
      <ellipse cx="338" cy="235" rx="5.5" ry="7" fill="${e.eyeDark}"/>
      <circle cx="332" cy="227" r="4.8" fill="#ffffff"/>
      <circle cx="345" cy="244" r="2.2" fill="#ffffff"/>
      <path d="M363 224 Q339 207 314 226" stroke="${LINE}" stroke-width="4.8" fill="none" stroke-linecap="round"/>
      <path d="M354 254 Q338 258 322 253" stroke="${LINE}" stroke-width="1.6" fill="none" stroke-linecap="round" opacity="0.55"/>

      <!-- 細緻圓弧眉毛 -->
      <path d="M239 198 Q261 190 282 201 M361 198 Q339 190 318 201" stroke="${LINE}" stroke-width="2.4" fill="none" stroke-linecap="round"/>
      <!-- 經典日系小巧微張櫻桃小嘴 -->
      <ellipse cx="300" cy="280" rx="4.2" ry="3.2" fill="#e11d48" opacity="0.65"/>
      <path d="M294 279 Q300 284 306 279" stroke="${LINE}" stroke-width="2.2" fill="none" stroke-linecap="round"/>
    `;

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 800">
  <defs>
    <linearGradient id="eyeG" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="${e.eyeDark}"/>
      <stop offset="52%" stop-color="${e.eye}"/>
      <stop offset="100%" stop-color="#e0f2fe"/>
    </linearGradient>
    <linearGradient id="faceG" x1="0" y1="0" x2="1" y2="0.4">
      <stop offset="0%" stop-color="${e.skinShadow}"/>
      <stop offset="22%" stop-color="${e.skin}"/>
      <stop offset="82%" stop-color="${e.skin}"/>
      <stop offset="100%" stop-color="${e.skinShadow}"/>
    </linearGradient>
    <radialGradient id="blushG" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#fb7185" stop-opacity="${isHurt ? 0.58 : 0.34}"/>
      <stop offset="100%" stop-color="#fb7185" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <!-- 圓潤小耳朵 -->
  <ellipse cx="223" cy="245" rx="9" ry="15" fill="${e.skin}" stroke="${LINE}" stroke-width="2.4"/>
  <ellipse cx="377" cy="245" rx="9" ry="15" fill="${e.skin}" stroke="${LINE}" stroke-width="2.4"/>
  <!-- 經典日系圓潤臉頰與小巧下巴 -->
  <path d="M226 160 Q300 124 374 160 Q382 236 360 274 Q332 304 300 308 Q268 304 240 274 Q218 236 226 160 Z"
        fill="url(#faceG)" stroke="${LINE}" stroke-width="2.8"/>
  <!-- 前髮下方柔和投陰影 -->
  <path d="M229 178 Q300 198 371 178 Q350 156 300 154 Q250 156 229 178 Z" fill="${e.skinShadow}" opacity="0.55"/>
  <!-- 臉頰紅暈與日系微陰影小鼻 -->
  <ellipse cx="253" cy="259" rx="24" ry="12" fill="url(#blushG)"/>
  <ellipse cx="347" cy="259" rx="24" ry="12" fill="url(#blushG)"/>
  <path d="M298 256 Q295 262 300 264" stroke="${LINE}" stroke-width="1.8" fill="none" stroke-linecap="round" opacity="0.72"/>
  <path d="M300 256 Q304 261 301 264" fill="${e.skinShadow}" opacity="0.75"/>
  ${eyes}
</svg>`;
}

function makeFrontHair(e) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 800">
  <defs>
    <linearGradient id="fh" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="${e.hairLight}"/>
      <stop offset="38%" stop-color="${e.hairMain}"/>
      <stop offset="100%" stop-color="${e.hairDark}"/>
    </linearGradient>
  </defs>
  <!-- 兩側輕盈垂落鬢髮（主要隨臉部晃動 + 微幅獨立擺動） -->
  <path d="M223 176 Q198 256 212 348 Q228 310 236 238 Z" fill="url(#fh)" stroke="${LINE}" stroke-width="2.4"/>
  <path d="M377 176 Q402 256 388 348 Q372 310 364 238 Z" fill="url(#fh)" stroke="${LINE}" stroke-width="2.4"/>
  <!-- 經典柔順分束瀏海 -->
  <path d="M214 196 Q222 108 300 108 Q378 108 386 196
           Q366 158 348 212 Q336 164 316 208
           Q304 156 290 218 Q276 162 256 212
           Q238 162 214 196 Z"
        fill="url(#fh)" stroke="${LINE}" stroke-width="2.6" stroke-linejoin="round"/>
  <!-- 絲滑圓潤天使環高光 -->
  <path d="M238 152 Q268 136 300 142 Q332 136 362 152" stroke="${e.hairLight}" stroke-width="6.5" fill="none" opacity="0.72" stroke-linecap="round"/>
  <path d="M250 164 Q276 154 294 158" stroke="#ffffff" stroke-width="2.6" fill="none" opacity="0.55" stroke-linecap="round"/>
  ${makeHeadgear(e)}
</svg>`;
}

function makeWeapon(e) {
  let wShape = '';
  switch (e.weaponStyle) {
    case 'katana':
      wShape = `
        <path d="M254 388 Q135 288 22 160 L15 170 Q125 302 238 404 Z" fill="#f8fafc" stroke="#1e293b" stroke-width="2.8"/>
        <ellipse cx="254" cy="396" rx="18" ry="8" transform="rotate(42 254 396)" fill="${e.accent}" stroke="${LINE}" stroke-width="2.2"/>
      `;
      break;
    case 'scythe':
      wShape = `
        <line x1="350" y1="538" x2="90" y2="160" stroke="#334155" stroke-width="10" stroke-linecap="round"/>
        <path d="M105 170 Q185 95 305 175 Q205 170 132 225 Z" fill="#a855f7" stroke="#09090b" stroke-width="3"/>
      `;
      break;
    case 'staff':
      wShape = `
        <line x1="278" y1="538" x2="115" y2="165" stroke="#eab308" stroke-width="8" stroke-linecap="round"/>
        <circle cx="108" cy="150" r="24" fill="none" stroke="${e.accent}" stroke-width="4.5"/>
        <circle cx="108" cy="150" r="10" fill="#38bdf8"/>
      `;
      break;
    case 'fan':
      wShape = `
        <path d="M262 398 L168 218 Q68 255 56 365 Z" fill="${e.outfitMain}" stroke="${e.accent}" stroke-width="3.5"/>
        <line x1="262" y1="398" x2="128" y2="254" stroke="${e.accent}" stroke-width="2.2"/>
        <line x1="262" y1="398" x2="88" y2="305" stroke="${e.accent}" stroke-width="2.2"/>
      `;
      break;
    case 'plasmaBlade':
      wShape = `
        <path d="M254 388 L28 180 L10 200 L232 414 Z" fill="${e.eye}" stroke="#ffffff" stroke-width="2.8"/>
        <path d="M242 400 L24 192" stroke="#ffffff" stroke-width="3.5"/>
      `;
      break;
    default:
      wShape = `
        <path d="M254 388 L28 180 L12 198 L232 412 Z" fill="#e2e8f0" stroke="#334155" stroke-width="3"/>
        <line x1="242" y1="400" x2="20" y2="189" stroke="#ffffff" stroke-width="2.2"/>
        <path d="M292 342 Q258 378 215 426 L228 438 Q268 394 304 354 Z" fill="${e.accent}" stroke="${LINE}" stroke-width="2.6"/>
      `;
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 800">
  <defs>
    <linearGradient id="armSkin" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${e.skin}"/>
      <stop offset="100%" stop-color="${e.skinShadow}"/>
    </linearGradient>
  </defs>
  <!-- 武器本體（左側持握） -->
  ${wShape}
  <!-- 左側手肘 (195, 480 為旋轉支點)、前臂與袖口 -->
  <path d="M198 424 Q168 486 202 518 Q228 532 256 490 Q276 456 286 422 L252 404 Q236 442 218 468 Q206 478 212 454 Z"
        fill="url(#armSkin)" stroke="${LINE}" stroke-width="2.6" stroke-linejoin="round"/>
  <!-- 手肘關節陰影 -->
  <path d="M212 500 Q200 496 194 482" stroke="${e.skinShadow}" stroke-width="2.6" fill="none" stroke-linecap="round"/>
  <!-- 護腕 / 袖口 -->
  <path d="M292 412 L248 392 L236 418 L280 438 Z" fill="${e.outfitSub}" stroke="${LINE}" stroke-width="2.4"/>
  <path d="M288 416 L246 397" stroke="${e.accent}" stroke-width="2.8" stroke-linecap="round"/>
  <!-- 握持武器的左手掌與手指 -->
  <ellipse cx="268" cy="400" rx="18" ry="15" transform="rotate(32 268 400)" fill="${e.skin}" stroke="${LINE}" stroke-width="2.5"/>
  <path d="M281 394 Q272 385 262 392 M277 401 Q268 392 258 399 M272 408 Q263 399 254 406"
        stroke="${LINE}" stroke-width="2.2" fill="none" stroke-linecap="round"/>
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
