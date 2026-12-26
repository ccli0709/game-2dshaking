import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const OUT_DIR = join(process.cwd(), 'public', 'assets', 'enemies');

const ENEMIES = [
  {
    id: 'isolde',
    name: '伊索德',
    hairMain: '#f5cc66',
    hairDark: '#b97d22',
    hairLight: '#fff0b3',
    skin: '#fde2d2',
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
    hairMain: '#2e1065',
    hairDark: '#0f0524',
    hairLight: '#a855f7',
    skin: '#fbe8ef',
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
    skin: '#f3e8ff',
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

function makeBg(e) {
  const [c1, c2, c3] = e.bgTheme;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 1066">
  <defs>
    <linearGradient id="bgSky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="${c1}"/>
      <stop offset="50%" stop-color="${c2}"/>
      <stop offset="100%" stop-color="${c3}"/>
    </linearGradient>
    <radialGradient id="halo" cx="50%" cy="42%" r="48%">
      <stop offset="0%" stop-color="${e.accent}" stop-opacity="0.32"/>
      <stop offset="100%" stop-color="${c2}" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="600" height="1066" fill="url(#bgSky)"/>
  <circle cx="300" cy="440" r="290" fill="url(#halo)"/>
  <g stroke="${e.accent}" stroke-opacity="0.22" fill="none" stroke-width="2">
    <circle cx="300" cy="440" r="220" stroke-dasharray="14 8"/>
    <circle cx="300" cy="440" r="175"/>
    <polygon points="300,220 490,550 110,550"/>
  </g>
  <path d="M0 800 L160 640 L340 750 L490 610 L600 720 L600 1066 L0 1066 Z" fill="${c3}" opacity="0.72"/>
  <path d="M0 880 L230 740 L430 840 L600 720 L600 1066 L0 1066 Z" fill="#09060e" opacity="0.55"/>
  <g fill="${e.hairLight}" opacity="0.35">
    <circle cx="85" cy="180" r="4"/><circle cx="515" cy="210" r="5"/>
    <circle cx="140" cy="340" r="3"/><circle cx="470" cy="360" r="4"/>
    <circle cx="95" cy="610" r="4"/><circle cx="520" cy="590" r="3"/>
  </g>
</svg>`;
}

function makeBackHair(e) {
  let shape = '';
  if (e.hairStyle === 'twintails') {
    shape = `
      <path d="M210 175 Q110 210 75 430 Q55 580 95 730 Q150 715 170 590 Q180 420 225 250 Z" fill="url(#hg)" stroke="#231410" stroke-width="4"/>
      <path d="M390 175 Q490 210 525 430 Q545 580 505 730 Q450 715 430 590 Q420 420 375 250 Z" fill="url(#hg)" stroke="#231410" stroke-width="4"/>
    `;
  } else if (e.hairStyle === 'drillCurls') {
    shape = `
      <path d="M215 175 Q135 230 140 340 Q105 420 135 510 Q100 600 145 700 Q205 660 195 540 Q220 420 225 270 Z" fill="url(#hg)" stroke="#231410" stroke-width="4"/>
      <path d="M385 175 Q465 230 460 340 Q495 420 465 510 Q500 600 455 700 Q395 660 405 540 Q380 420 375 270 Z" fill="url(#hg)" stroke="#231410" stroke-width="4"/>
    `;
  } else if (e.hairStyle === 'highPonytail') {
    shape = `
      <path d="M325 110 Q465 115 510 310 Q545 480 485 630 Q420 570 425 430 Q415 270 340 175 Z" fill="url(#hg)" stroke="#231410" stroke-width="4"/>
    `;
  } else if (e.hairStyle === 'cyberBob' || e.hairStyle === 'fluffyBob') {
    shape = `
      <path d="M205 160 Q145 250 155 375 Q225 405 300 390 Q375 405 445 375 Q455 250 395 160 Z" fill="url(#hg)" stroke="#231410" stroke-width="4"/>
    `;
  } else {
    shape = `
      <path d="M205 150 Q130 245 115 435 Q85 595 120 745 Q195 765 255 715 L345 715 Q405 765 480 745 Q515 595 485 435 Q470 245 395 150 Z" fill="url(#hg)" stroke="#231410" stroke-width="4"/>
    `;
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 800">
  <defs>
    <linearGradient id="hg" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="${e.hairLight}"/>
      <stop offset="35%" stop-color="${e.hairMain}"/>
      <stop offset="100%" stop-color="${e.hairDark}"/>
    </linearGradient>
  </defs>
  ${shape}
  <path d="M165 340 Q145 480 155 620 M435 340 Q455 480 445 620" stroke="${e.hairLight}" stroke-width="3" fill="none" opacity="0.45"/>
</svg>`;
}

function makeBody(e) {
  let skirt = '';
  if (e.outfitStyle === 'qipao') {
    skirt = `
      <path d="M235 520 L365 520 L395 720 L315 720 L300 615 L285 720 L205 720 Z" fill="${e.outfitMain}" stroke="#231410" stroke-width="3.5"/>
      <path d="M238 525 L210 715 M362 525 L390 715" stroke="${e.accent}" stroke-width="4"/>
    `;
  } else if (e.outfitStyle === 'fighter') {
    skirt = `
      <path d="M235 535 L365 535 L385 655 L312 655 L300 605 L288 655 L215 655 Z" fill="${e.outfitSub}" stroke="#231410" stroke-width="3.5"/>
      <path d="M230 530 Q300 555 370 530 L365 555 Q300 580 235 555 Z" fill="${e.accent}" stroke="#231410" stroke-width="2.5"/>
    `;
  } else {
    skirt = `
      <path d="M235 545 L365 545 L435 720 L165 720 Z" fill="${e.outfitSub}" stroke="#231410" stroke-width="3.5"/>
      <path d="M255 550 L225 720 M285 550 L275 720 M315 550 L325 720 M345 550 L375 720" stroke="#09060e" stroke-width="2.5" opacity="0.45"/>
      <path d="M165 720 Q200 704 235 720 Q270 704 300 720 Q330 704 365 720 Q400 704 435 720" fill="none" stroke="${e.accent}" stroke-width="4"/>
      <path d="M235 525 L165 568 L155 660 L252 630 Z" fill="${e.outfitMain}" stroke="#231410" stroke-width="3.5"/>
      <path d="M365 525 L435 568 L445 660 L348 630 Z" fill="${e.outfitMain}" stroke="#231410" stroke-width="3.5"/>
    `;
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 800">
  <defs>
    <linearGradient id="bodyG" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${e.outfitMain}"/>
      <stop offset="100%" stop-color="${e.outfitSub}"/>
    </linearGradient>
  </defs>
  <!-- 脖子與鎖骨 -->
  <rect x="276" y="290" width="48" height="50" fill="${e.skin}" stroke="#231410" stroke-width="3"/>
  <path d="M245 340 Q300 375 355 340 L375 390 L225 390 Z" fill="${e.skin}" stroke="#231410" stroke-width="3"/>
  <!-- 頸圈/領飾 -->
  <path d="M266 322 Q300 338 334 322 L330 338 Q300 352 270 338 Z" fill="${e.accent}" stroke="#231410" stroke-width="2.5"/>
  <!-- 雙肩與手臂 -->
  <path d="M242 342 Q175 350 158 422 L218 446 L252 382 Z" fill="url(#bodyG)" stroke="#231410" stroke-width="3.5"/>
  <path d="M358 342 Q425 350 442 422 L382 446 L348 382 Z" fill="url(#bodyG)" stroke="#231410" stroke-width="3.5"/>
  <path d="M412 435 Q455 510 478 592 L442 608 Q418 532 385 465 Z" fill="${e.skin}" stroke="#231410" stroke-width="3"/>
  <!-- 束腰 -->
  <path d="M242 490 L358 490 L368 552 L232 552 Z" fill="${e.outfitSub}" stroke="#231410" stroke-width="3"/>
  <circle cx="300" cy="542" r="10" fill="${e.accent}" stroke="#231410" stroke-width="2.5"/>
  ${skirt}
</svg>`;
}

function makeChest(e) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 800">
  <defs>
    <radialGradient id="cg" cx="38%" cy="32%" r="68%">
      <stop offset="0%" stop-color="#ffffff"/>
      <stop offset="45%" stop-color="${e.outfitMain}"/>
      <stop offset="100%" stop-color="${e.outfitSub}"/>
    </radialGradient>
  </defs>
  <path d="M222 365 Q300 342 378 365 Q440 426 418 504 Q375 548 300 538 Q225 548 182 504 Q160 426 222 365 Z"
        fill="url(#cg)" stroke="#231410" stroke-width="3.5"/>
  <!-- 胸部立體高光與陰影 -->
  <ellipse cx="250" cy="430" rx="34" ry="22" fill="#ffffff" opacity="0.28" transform="rotate(-18 250 430)"/>
  <ellipse cx="350" cy="430" rx="34" ry="22" fill="#ffffff" opacity="0.28" transform="rotate(18 350 430)"/>
  <path d="M210 495 Q255 522 296 492 M390 495 Q345 522 304 492" stroke="#231410" stroke-width="2.5" fill="none" opacity="0.45"/>
  <!-- 專屬胸甲徽章與蕾絲花紋 -->
  <path d="M300 385 L310 405 L330 402 L315 416 L320 436 L300 425 L280 436 L285 416 L270 402 L290 405 Z"
        fill="${e.accent}" stroke="#231410" stroke-width="2"/>
  <path d="M235 375 Q300 405 365 375" stroke="${e.accent}" stroke-width="3.5" fill="none"/>
  <path d="M286 445 Q248 470 226 512 M314 445 Q352 470 374 512" stroke="${e.accent}" stroke-width="2.5" fill="none"/>
</svg>`;
}

function makeHeadgear(e) {
  switch (e.headgear) {
    case 'foxEars':
      return `
        <path d="M225 162 L195 75 L268 128 Z" fill="${e.hairMain}" stroke="#231410" stroke-width="3.5"/>
        <path d="M224 148 L207 96 L252 128 Z" fill="#fda4af"/>
        <path d="M375 162 L405 75 L332 128 Z" fill="${e.hairMain}" stroke="#231410" stroke-width="3.5"/>
        <path d="M376 148 L393 96 L348 128 Z" fill="#fda4af"/>
      `;
    case 'demonHorns':
      return `
        <path d="M238 142 Q202 95 224 55 Q245 90 258 132 Z" fill="#7f1d1d" stroke="#231410" stroke-width="3"/>
        <path d="M362 142 Q398 95 376 55 Q355 90 342 132 Z" fill="#7f1d1d" stroke="#231410" stroke-width="3"/>
      `;
    case 'nunVeil':
      return `
        <path d="M205 165 Q235 90 300 90 Q365 90 395 165 L415 260 L378 260 L368 150 Q300 125 232 150 L222 260 L185 260 Z" fill="${e.outfitMain}" stroke="#231410" stroke-width="3"/>
        <path d="M300 100 L300 128 M290 112 L310 112" stroke="${e.accent}" stroke-width="4"/>
      `;
    case 'maidCat':
      return `
        <path d="M215 155 Q300 115 385 155" stroke="#ffffff" stroke-width="14" fill="none" stroke-linecap="round"/>
        <path d="M232 140 L212 85 L265 125 Z" fill="#18181b" stroke="#231410" stroke-width="3"/>
        <path d="M368 140 L388 85 L335 125 Z" fill="#18181b" stroke="#231410" stroke-width="3"/>
      `;
    case 'roseCrown':
      return `
        <circle cx="240" cy="135" r="16" fill="#e11d48" stroke="#231410" stroke-width="2.5"/>
        <circle cx="268" cy="122" r="14" fill="#fb7185" stroke="#231410" stroke-width="2.5"/>
        <circle cx="360" cy="135" r="16" fill="#e11d48" stroke="#231410" stroke-width="2.5"/>
      `;
    case 'valkyrieWings':
      return `
        <path d="M218 220 L150 150 L185 200 L145 195 L205 235 Z" fill="#f8fafc" stroke="#231410" stroke-width="2.5"/>
        <path d="M382 220 L450 150 L415 200 L455 195 L395 235 Z" fill="#f8fafc" stroke="#231410" stroke-width="2.5"/>
      `;
    case 'visor':
      return `
        <rect x="234" y="138" width="132" height="24" rx="8" fill="#0f172a" stroke="${e.accent}" stroke-width="3"/>
        <circle cx="260" cy="150" r="6" fill="#22d3ee"/><circle cx="340" cy="150" r="6" fill="#ec4899"/>
      `;
    case 'odango':
      return `
        <circle cx="215" cy="132" r="28" fill="${e.hairMain}" stroke="#231410" stroke-width="3.5"/>
        <circle cx="385" cy="132" r="28" fill="${e.hairMain}" stroke="#231410" stroke-width="3.5"/>
        <path d="M202 156 L196 196 M398 156 L404 196" stroke="${e.accent}" stroke-width="4"/>
      `;
    default:
      return `
        <path d="M222 268 L216 288 L222 298 L228 288 Z" fill="${e.eye}" stroke="#231410" stroke-width="2"/>
        <path d="M378 268 L372 288 L378 298 L384 288 Z" fill="${e.eye}" stroke="#231410" stroke-width="2"/>
      `;
  }
}

function makeHead(e, isHurt) {
  const eyes = isHurt
    ? `
      <path d="M240 222 L278 236 L240 248" stroke="#1e293b" stroke-width="5.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M360 222 L322 236 L360 248" stroke="#1e293b" stroke-width="5.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M238 202 L282 216 M362 202 L318 216" stroke="#231410" stroke-width="3.5" stroke-linecap="round"/>
      <rect x="276" y="270" width="48" height="16" rx="6" fill="#ffffff" stroke="#231410" stroke-width="3"/>
      <line x1="292" y1="270" x2="292" y2="286" stroke="#231410" stroke-width="2"/>
      <line x1="308" y1="270" x2="308" y2="286" stroke="#231410" stroke-width="2"/>
    `
    : `
      <ellipse cx="262" cy="235" rx="22" ry="17" fill="#ffffff" stroke="#1e293b" stroke-width="3"/>
      <ellipse cx="264" cy="236" rx="13" ry="14" fill="${e.eye}"/>
      <ellipse cx="264" cy="236" rx="7" ry="8" fill="${e.eyeDark}"/>
      <circle cx="257" cy="229" r="4" fill="#ffffff"/>
      <circle cx="270" cy="242" r="2" fill="#ffffff"/>
      <path d="M232 222 Q262 212 288 226" stroke="#0f172a" stroke-width="6" fill="none" stroke-linecap="round"/>

      <ellipse cx="338" cy="235" rx="22" ry="17" fill="#ffffff" stroke="#1e293b" stroke-width="3"/>
      <ellipse cx="336" cy="236" rx="13" ry="14" fill="${e.eye}"/>
      <ellipse cx="336" cy="236" rx="7" ry="8" fill="${e.eyeDark}"/>
      <circle cx="329" cy="229" r="4" fill="#ffffff"/>
      <circle cx="342" cy="242" r="2" fill="#ffffff"/>
      <path d="M368 222 Q338 212 312 226" stroke="#0f172a" stroke-width="6" fill="none" stroke-linecap="round"/>

      <path d="M240 200 L282 212 M360 200 L318 212" stroke="#231410" stroke-width="3.2" stroke-linecap="round"/>
      <path d="M284 275 Q300 284 316 272" stroke="#231410" stroke-width="3" fill="none" stroke-linecap="round"/>
    `;

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 800">
  <defs>
    <linearGradient id="fh" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="${e.hairLight}"/>
      <stop offset="100%" stop-color="${e.hairMain}"/>
    </linearGradient>
  </defs>
  <ellipse cx="222" cy="248" rx="11" ry="18" fill="${e.skin}" stroke="#231410" stroke-width="3"/>
  <ellipse cx="378" cy="248" rx="11" ry="18" fill="${e.skin}" stroke="#231410" stroke-width="3"/>
  <path d="M226 155 Q300 120 374 155 Q386 245 362 286 Q300 322 238 286 Q214 245 226 155 Z"
        fill="${e.skin}" stroke="#231410" stroke-width="3.5"/>
  <ellipse cx="254" cy="258" rx="24" ry="12" fill="#f43f5e" opacity="${isHurt ? 0.58 : 0.36}"/>
  <ellipse cx="346" cy="258" rx="24" ry="12" fill="#f43f5e" opacity="${isHurt ? 0.58 : 0.36}"/>
  ${eyes}
  <!-- 兩側鬢髮與前髮 -->
  <path d="M220 198 Q224 108 300 112 Q376 108 380 198 Q364 142 312 138 Q254 138 220 198 Z"
        fill="url(#fh)" stroke="#231410" stroke-width="3.2"/>
  <path d="M220 195 Q208 265 222 325 Q236 285 232 225 Z" fill="url(#fh)" stroke="#231410" stroke-width="2.5"/>
  <path d="M380 195 Q392 265 378 325 Q364 285 368 225 Z" fill="url(#fh)" stroke="#231410" stroke-width="2.5"/>
  ${makeHeadgear(e)}
</svg>`;
}

function makeWeapon(e) {
  let wShape = '';
  switch (e.weaponStyle) {
    case 'katana':
      wShape = `
        <path d="M352 385 Q475 285 585 160 L592 170 Q482 300 368 402 Z" fill="#f8fafc" stroke="#1e293b" stroke-width="3"/>
        <ellipse cx="352" cy="396" rx="18" ry="8" transform="rotate(-42 352 396)" fill="${e.accent}" stroke="#231410" stroke-width="2.5"/>
      `;
      break;
    case 'scythe':
      wShape = `
        <line x1="250" y1="540" x2="510" y2="160" stroke="#334155" stroke-width="11" stroke-linecap="round"/>
        <path d="M495 170 Q415 95 295 175 Q395 170 468 225 Z" fill="#a855f7" stroke="#09090b" stroke-width="3.5"/>
      `;
      break;
    case 'staff':
      wShape = `
        <line x1="330" y1="540" x2="485" y2="165" stroke="#eab308" stroke-width="9" stroke-linecap="round"/>
        <circle cx="492" cy="150" r="24" fill="none" stroke="${e.accent}" stroke-width="5"/>
        <circle cx="492" cy="150" r="10" fill="#38bdf8"/>
      `;
      break;
    case 'fan':
      wShape = `
        <path d="M345 400 L435 220 Q535 255 545 365 Z" fill="${e.outfitMain}" stroke="${e.accent}" stroke-width="4"/>
        <line x1="345" y1="400" x2="475" y2="255" stroke="${e.accent}" stroke-width="2.5"/>
        <line x1="345" y1="400" x2="515" y2="305" stroke="${e.accent}" stroke-width="2.5"/>
      `;
      break;
    case 'plasmaBlade':
      wShape = `
        <path d="M350 385 L575 180 L592 200 L372 412 Z" fill="${e.eye}" stroke="#ffffff" stroke-width="3"/>
        <path d="M362 398 L580 192" stroke="#ffffff" stroke-width="4"/>
      `;
      break;
    default:
      wShape = `
        <path d="M350 385 L575 180 L590 198 L372 410 Z" fill="#e2e8f0" stroke="#334155" stroke-width="3.5"/>
        <line x1="362" y1="398" x2="582" y2="189" stroke="#ffffff" stroke-width="2.5"/>
        <path d="M312 340 Q345 375 388 425 L376 436 Q336 392 300 352 Z" fill="${e.accent}" stroke="#231410" stroke-width="3"/>
      `;
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 800">
  ${wShape}
  <rect x="285" y="385" width="56" height="44" rx="14" transform="rotate(-38 314 408)" fill="${e.outfitMain}" stroke="#231410" stroke-width="3.5"/>
</svg>`;
}

for (const e of ENEMIES) {
  const dir = join(OUT_DIR, e.id);
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, 'bg.svg'), makeBg(e), 'utf8');
  writeFileSync(join(dir, 'backHair.svg'), makeBackHair(e), 'utf8');
  writeFileSync(join(dir, 'body.svg'), makeBody(e), 'utf8');
  writeFileSync(join(dir, 'chest.svg'), makeChest(e), 'utf8');
  writeFileSync(join(dir, 'headNormal.svg'), makeHead(e, false), 'utf8');
  writeFileSync(join(dir, 'headHurt.svg'), makeHead(e, true), 'utf8');
  writeFileSync(join(dir, 'weapon.svg'), makeWeapon(e), 'utf8');
}

console.log(`Generated ${ENEMIES.length} enemy CG sets (70 SVG files).`);
