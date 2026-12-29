export type CgPartKey =
  | 'backHair'
  | 'body'
  | 'bodyInner'
  | 'chest'
  | 'headNormal'
  | 'headHurt'
  | 'frontHair'
  | 'weapon';

export type PoseKey =
  | 'idle'
  | 'attackWindup'
  | 'attackSlash'
  | 'hurt'
  | 'chestBreak'
  | 'clear'
  | 'attackTop'
  | 'attackMiddle'
  | 'attackBottom'
  | 'hurtTop'
  | 'hurtMiddle'
  | 'hurtBottom'
  | 'idle_broken'
  | 'attackTop_broken'
  | 'attackMiddle_broken'
  | 'attackBottom_broken'
  | 'attackSlash_broken'
  | 'hurtTop_broken'
  | 'hurtMiddle_broken'
  | 'hurtBottom_broken'
  | 'clear_broken';

export const POSE_ORDER: PoseKey[] = [
  'idle',
  'attackTop',
  'attackMiddle',
  'attackBottom',
  'attackSlash',
  'hurtTop',
  'hurtMiddle',
  'hurtBottom',
  'chestBreak',
  'clear',
  'idle_broken',
  'attackTop_broken',
  'attackMiddle_broken',
  'attackBottom_broken',
  'attackSlash_broken',
  'hurtTop_broken',
  'hurtMiddle_broken',
  'hurtBottom_broken',
  'chestBreak',
  'clear_broken',
];

export interface DeformZone {
  cx: number;
  cy: number;
  rx: number;
  ry: number;
}

export interface DeformZonesConfig {
  chest: DeformZone;
  hairL: DeformZone;
  hairR: DeformZone;
  skirt: DeformZone;
}

export interface PoseSheetConfig {
  image: string | null;
  cols: number;
  rows: number;
  scale: number;
  offsetX: number;
  offsetY: number;
  deformZones: DeformZonesConfig;
}

export type DialogueCategory = 'idle' | 'perfect' | 'late' | 'miss' | 'fever' | 'clear';

export interface CgPartConfig {
  image: string | null;
  offsetX: number;
  offsetY: number;
  scale: number;
}

export interface EnemyProfile {
  id: string;
  name: string;
  title: string;
  personality: string;
  maxHpPerShield: number;
  maxShields: number;
  backgroundImage: string | null;
  cgParts: Record<CgPartKey, CgPartConfig>;
  poseSheet?: PoseSheetConfig;
  dialogues: Record<DialogueCategory, string[]>;
}

export function createDefaultDeformZones(): DeformZonesConfig {
  return {
    chest: { cx: 0.5, cy: 0.52, rx: 0.14, ry: 0.09 },
    hairL: { cx: 0.37, cy: 0.6, rx: 0.09, ry: 0.18 },
    hairR: { cx: 0.63, cy: 0.6, rx: 0.09, ry: 0.18 },
    skirt: { cx: 0.5, cy: 0.79, rx: 0.17, ry: 0.11 },
  };
}

export function createDefaultPoseSheet(image: string | null = null): PoseSheetConfig {
  return {
    image,
    cols: 5,
    rows: 4,
    scale: 1,
    offsetX: 0,
    offsetY: 0,
    deformZones: createDefaultDeformZones(),
  };
}

export const DEFAULT_STYLE_PROMPT = `Ultra-high-definition 2D Japanese bishoujo anime game illustration, masterwork 4K-grade sharp rendering, razor-sharp facial features and jewel-like anime eyes, crisp cel-shaded coloring, clean dark variable-weight lineart, luminous anime skin shading with soft rosy blush on cheeks/shoulders/knees, glossy volumetric hair highlights, ornate fantasy temple/battle attire with metallic gold trim and crisp fabric folds, voluptuous busty bishoujo proportions. Full-body head-to-toe composition in every pose with both feet/shoes completely visible (never cropped at thighs, knees, or ankles). High-impact dynamic active attack strikes at the exact moment of impact (with dramatic weapon motion arcs, or glowing magic circles and explosive spell energy bursts for mage/caster types) & flustered armor-broken expressions, clean solid #00FF00 chroma key green background, NO text, NO UI, NO borders, NO background shadows. Story tone: high-fantasy sacred academy & heroic duelists. Batch Generation & Local Stitching Workflow: Generate in 5 batches of 2x2 grids (1:1 aspect ratio, 1024x1024 per batch, 512x512 native resolution per cell) instead of a single 5x4 sheet, then stitch locally into the final 5x4 (2560x2048) sprite sheet; lock Batch 1 (poses 1-4) as the reference image for Batches 2-5 (5-8, 9-12, 13-16, 17-20) to guarantee 100% consistent character design, head-to-body scale, centered alignment (50% X, feet at 95% Y, >=8% top headroom), and uniform #00FF00 green background across all 20 cells.`;

export function buildEnemySheetPrompt(enemy: EnemyProfile, stylePrompt: string = DEFAULT_STYLE_PROMPT): string {
  const dialogueSummary = [
    `idle: ${enemy.dialogues.idle.join(' / ')}`,
    `perfect(受擊): ${enemy.dialogues.perfect.join(' / ')}`,
    `late(格擋): ${enemy.dialogues.late.join(' / ')}`,
    `miss(敵攻): ${enemy.dialogues.miss.join(' / ')}`,
    `fever(連擊): ${enemy.dialogues.fever.join(' / ')}`,
    `clear(戰敗): ${enemy.dialogues.clear.join(' / ')}`,
  ].join('\n  ');

  return `Ultra-high-definition 2D anime game character sprite sheet, 5x4 grid (20 equal 1:1 square panels, total 2560x2048), clean solid #00FF00 chroma green background, consistent character design, complete head-to-toe full-body standing/action portrait (including full legs, boots/shoes, and feet in every cell), NO text, NO UI, NO borders.

Art Style & World Tone:
${stylePrompt.trim()}

Character Spec:
- Name: ${enemy.name} (${enemy.title})
- Personality & Setting: ${enemy.personality}
- Voice & Dialogue Reference (match facial expressions & attitude):
  ${dialogueSummary}

5x4 Panels (Left-to-Right, Top-to-Bottom):
Row 1 (Normal Armor):
1. idle: Confident full-body standing combat pose, holding signature weapon at side.
2. attackTop: Active high-angle downward strike at the moment of impact—forcefully swinging weapon down from overhead with sharp slash arc (or unleashing a descending magic burst/sigil for caster types), fierce expression.
3. attackMiddle: Active mid-level horizontal thrust/strike at the moment of impact—lunging forward with weapon thrusting/sweeping at chest height and impact shockwave (or firing a forward magic beam/spell burst for caster types).
4. attackBottom: Active low-angle sweeping strike at the moment of impact—low lunge sweeping weapon across ankle/knee level with dynamic motion trail (or erupting ground-level magic wave for caster types).
5. attackSlash: Explosive full-power finishing slash/spell impact—forward lunge with dramatic weapon arc or intense magic detonation, fierce expression.

Row 2 (Normal Hurt / Break / Clear):
6. hurtTop: Upper-body hit reaction, flinching backward shielding chest/head, blushing "> <" face.
7. hurtMiddle: Mid-body hit reaction, hunching slightly clutching abdomen, blushing "> <" face.
8. hurtBottom: Lower-body hit reaction, stumbling off-balance, panicked blushing "> <" face.
9. chestBreak: Upper chest armor shattered/torn, revealing fitted inner lace corset/lingerie, flustered blush.
10. clear: Kneeling/sitting defeated on ground, exhausted breath, teary blush, weapon dropped.

Row 3 (Armor-Broken — shattered armor, more skin & inner lingerie exposed, shy blushing expressions, keeping active mid-strike impact poses for 12–15):
11. idle_broken | 12. attackTop_broken | 13. attackMiddle_broken | 14. attackBottom_broken | 15. attackSlash_broken

Row 4 (Armor-Broken Hurt & Clear):
16. hurtTop_broken | 17. hurtMiddle_broken | 18. hurtBottom_broken | 19. chestBreak | 20. clear_broken

[Output & 5x4 Import Specification — Ready for Direct Game Import]:
- Output a SINGLE merged PNG/JPG sprite sheet image in exact 5:4 aspect ratio (5 columns × 4 rows = 20 equal 1:1 square cells, total 2560x2048, each cell 512x512) with crisp, sharp, high-definition details (no blurry faces or low-res artifacts).
- Strictly NO grid lines, NO borders, NO panel dividers, NO text labels, NO numbers, NO UI elements, NO cast shadows on the background.
- Background: 100% uniform solid #00FF00 chroma key green across all 20 cells (for one-click auto green-screen removal).
- Alignment & Scale Consistency: Keep full head-to-toe character horizontally centered at 50% of each 512x512 cell, entire feet/shoes completely visible with bottom anchor aligned at 95% from top, >=8% headroom at top (NO knee, thigh, or foot cropping in any cell), and maintain identical head-to-body scale across all 20 panels (kneeling/defeated poses stay proportionally smaller than standing poses).`;
}

export interface GameConfig {
  activeEnemyId: string;
  stylePrompt: string;
  enemies: EnemyProfile[];
}

export const CG_PART_META: { key: CgPartKey; label: string; hint: string }[] = [
  { key: 'frontHair', label: '前髮層 (Front Hair)', hint: '頭頂瀏海與頭飾，綁定 frontHair 彈簧' },
  { key: 'headNormal', label: '頭部正常表情 (Normal)', hint: '一般 / 攻擊狀態顯示' },
  { key: 'headHurt', label: '頭部受擊表情 (Hurt)', hint: '格擋反擊與 Fever 連點時切換' },
  { key: 'backHair', label: '後髮層 (Back Hair)', hint: '頭部後方長髮，綁定 hair 彈簧大幅擺動' },
  { key: 'chest', label: '胸部 / 胸甲層 (Chest)', hint: '綁定 chest 彈簧，位於內衣層上方，破甲時隱藏' },
  { key: 'bodyInner', label: '身體 / 內衣層 (Inner)', hint: '位於身體/鎧甲層下方，貼身馬甲內衣層' },
  { key: 'body', label: '身體 / 鎧甲層 (Body)', hint: '綁定 body 彈簧，角色主體鎧甲層' },
  { key: 'weapon', label: '武器層 (Weapon)', hint: '綁定 sword 彈簧，攻擊與揮砍動畫' },
];

export const DIALOGUE_META: { key: DialogueCategory; label: string }[] = [
  { key: 'idle', label: '一般 / 攻擊前搖' },
  { key: 'perfect', label: '完美格擋 (Perfect)' },
  { key: 'late', label: '勉強格擋 (Inside)' },
  { key: 'miss', label: '格擋失敗 (Miss)' },
  { key: 'fever', label: 'Fever Time 連點受擊' },
  { key: 'clear', label: '擊敗 (Stage Clear)' },
];

function makeParts(id: string): Record<CgPartKey, CgPartConfig> {
  const base = `${import.meta.env.BASE_URL}assets/enemies/${id}`;
  return {
    backHair: { image: `${base}/backHair.svg`, offsetX: 0, offsetY: 0, scale: 1 },
    body: { image: `${base}/body.svg`, offsetX: 0, offsetY: 0, scale: 1 },
    bodyInner: { image: `${base}/bodyInner.svg`, offsetX: 0, offsetY: 0, scale: 1 },
    chest: { image: `${base}/chest.svg`, offsetX: 0, offsetY: 0, scale: 1 },
    headNormal: { image: `${base}/headNormal.svg`, offsetX: 0, offsetY: 0, scale: 1 },
    headHurt: { image: `${base}/headHurt.svg`, offsetX: 0, offsetY: 0, scale: 1 },
    frontHair: { image: `${base}/frontHair.svg`, offsetX: 0, offsetY: 0, scale: 1 },
    weapon: { image: `${base}/weapon.svg`, offsetX: 0, offsetY: 0, scale: 1 },
  };
}

function makePoseSheet(id: string): PoseSheetConfig {
  return createDefaultPoseSheet(`${import.meta.env.BASE_URL}assets/enemies/${id}/poses/${id}-cg-merged.png`);
}

function makeDialogues(
  name: string,
  tone: {
    idle: string[];
    perfect: string[];
    late: string[];
    miss: string[];
    fever: string[];
    clear: string[];
  },
): Record<DialogueCategory, string[]> {
  // 確保每種情境至少 10 句
  const pad = (arr: string[], suffix: string) => {
    const out = [...arr];
    while (out.length < 10) {
      out.push(`${name}：${arr[out.length % arr.length]}${suffix}`);
    }
    return out.slice(0, 10);
  };
  return {
    idle: pad(tone.idle, ''),
    perfect: pad(tone.perfect, ''),
    late: pad(tone.late, ''),
    miss: pad(tone.miss, ''),
    fever: pad(tone.fever, ''),
    clear: pad(tone.clear, ''),
  };
}

export function createDefaultEnemies(): EnemyProfile[] {
  return [
    {
      id: 'isolde',
      name: '伊索德',
      title: '聖殿傲嬌女騎士',
      personality: '高傲強氣、嘴硬心軟',
      maxHpPerShield: 10000,
      maxShields: 3,
      backgroundImage: `${import.meta.env.BASE_URL}assets/enemies/isolde/bg.svg`,
      cgParts: makeParts('isolde'),
      poseSheet: makePoseSheet('isolde'),
      dialogues: makeDialogues('伊索德', {
        idle: [
          '剛才微微抖了一下，我全都看見了喔。想掩飾也是沒用的呢。',
          '這點程度就想擋下我的劍？你的呼吸都亂了喔？',
          '盯著我看得這麼入神，是哪裡讓你移不開視線了呢？',
          '鎧甲下面可是很敏感的，別以為隨便揮兩下就能碰得到。',
          '心跳聲大到我都聽見了喔…在緊張什麼呢？',
          '眼神這麼灼熱，你是想格擋，還是想做別的事？',
          '別光顧著看上面，我的劍可不會對你手下留情喔。',
          '手指在發抖了呢，要不要我靠得更近一點教你？',
          '這身騎士服可是很緊的…可別不小心把扣子弄鬆了喔。',
          '來吧，讓我看看你能忍耐到什麼時候。',
        ],
        perfect: [
          '唔…！居然完全看穿了我的劍路…好、好深的力道！',
          '可惡…手腕被震得好麻，連身體都跟著晃起來了…！',
          '這一擊的衝擊直接傳進來了…不、不許再盯著看！',
          '哼、算你厲害…居然能把我的攻勢接得這麼深！',
          '呀…！震動太大了，胸甲都要移位了啦！',
          '這股力道是怎麼回事…全身都在發燙了…！',
          '別、別趁機靠這麼近！只是剛好被你擋下而已！',
          '唔嗯…被正面彈開的感覺…意外地讓人腿軟呢…',
          '你故意的對吧？每次都挑這種讓人喘不過氣的時機！',
          '手心都出汗了…再這樣下去我真的會撐不住喔…',
        ],
        late: [
          '反應慢了半拍喔，勉強擋下也是很狼狽呢。',
          '哼，差點就砍中你了，嚇得心跳加速了嗎？',
          '剛才那一瞬的擦身而過，味道聞得很清楚吧？',
          '明明差一點就錯過了，還真會死纏爛打呢。',
          '看你這麼拚命補救的樣子，真是讓人想再多欺負你一點。',
          '這種半吊子的力道，只能讓我微微晃一下而已喔？',
          '呼…還好你動作夠快，不然剛才就真的碰到了呢。',
          '真危險呀…差點就要用身體接下你的反擊了。',
          '這麼急著想抓住節奏，是等不及要進下一輪了嗎？',
          '勉強及格吧…下次可沒這麼容易讓你擦邊過關喔。',
        ],
        miss: [
          '哈哈！這破綻未免也太大了吧！',
          '連這都躲不掉，該不會已經看呆了？',
          '太慢了喔～我的劍都已經貼到你面前了呢。',
          '眼神到底飄去哪裡了？這裡才是重點喔！',
          '連碰都沒碰到就結束了？真讓人失望呀。',
          '這樣就腿軟了嗎？那待會兒我可要更用力囉。',
          '破綻百出呢…真想看看你被逼到絕境的表情。',
          '就這點本事，還敢妄想讓我屈服嗎？',
          '哼哼，你剛才是不是分心去想奇怪的事了？',
          '再這樣放空下去，我可就要把你徹底壓制囉。',
        ],
        fever: [
          '等、等一下！不要一直點那裡啊——！',
          '呀啊！鎧甲要撐不住了！！',
          '太快了…！手速這麼快是要對我做什麼啦！',
          '住手…再這樣連續震動下去…真的會壞掉的…！',
          '唔嗯…！節奏完全停不下來…別、別再戳了！',
          '呼啊…胸部…一直在晃…不許看！',
          '這種密集的觸感…到底還要持續幾秒啊…！',
          '快停下…聲音都要忍不住漏出來了…！',
          '明明只是在戰鬥…為什麼身體會這麼熱…！',
          '呀…！連裙甲都要被震鬆了…你這個大色狼！',
        ],
        clear: [
          '不可能…我堂堂騎士團長竟然會輸…隨你處置吧…',
          '哈啊…哈啊…完全沒力氣反抗了…你滿意了嗎？',
          '鎧甲都被震散了…這副狼狽的樣子只准你看喔…',
          '輸給你了…要怎麼懲罰我，就由你決定吧…',
          '全身軟綿綿的…下次見面，我一定會討回來的…！',
          '唔…居然被逼到這種地步…真是敗給你了呢。',
          '呼吸都還沒平復…先說好，不准趁人之危喔…？',
          '算你贏了…但我的眼神，可還沒對你認輸喔。',
          '這麼想看我認輸的表情嗎？…真是拿你沒辦法呢。',
          '結束了嗎…稍微、讓我靠一下喘口氣吧…',
        ],
      }),
    },
    {
      id: 'kaguya',
      name: '輝夜',
      title: '妖豔九尾狐巫女',
      personality: '嫵媚挑逗、慵懶勾人',
      maxHpPerShield: 12000,
      maxShields: 3,
      backgroundImage: `${import.meta.env.BASE_URL}assets/enemies/kaguya/bg.svg`,
      cgParts: makeParts('kaguya'),
      poseSheet: makePoseSheet('kaguya'),
      dialogues: makeDialogues('輝夜', {
        idle: [
          '呵呵…想觸摸我的狐耳嗎？那得先接住這一刀喔。',
          '巫女服下面可是什麼都沒穿…喔？你臉紅了呢。',
          '今晚的月色真美，正適合把你徹底吞吃入腹呢～',
          '別只盯著胸口的鈴鐺看，小心被我的狐火燒傷喔。',
          '你的魂魄都在顫抖了…是害怕，還是興奮呢？',
        ],
        perfect: [
          '呀啊…這力道真直接，連尾巴根部都麻起來了呢…',
          '唔…好猛烈的反擊，人家差點就站不穩了喔♥',
          '居然接得住我的居合…你比想像中還要壞心眼呢。',
          '衣領被震開了啦…真是個不解風情的傢伙。',
          '嗯哼…這種讓人全身發燙的震動，還真不賴呢。',
        ],
        late: [
          '差一點點就吻到刀鋒了呢，真可惜～',
          '這麼勉強才接住，是捨不得傷到人家嗎？',
          '擦身而過的溫度…你感受到了吧？',
          '反應再慢半秒，你可就要變成我的俘虜囉。',
          '呼呼，急著補救的樣子也很可愛呢。',
        ],
        miss: [
          '哎呀～被我的魅惑迷住而動彈不得了嗎？',
          '連這一刀都躲不掉，今晚你就留下來陪我吧♥',
          '破綻好大呀…要我溫柔一點嗎？',
          '太慢囉，我的尾巴都要纏上你的脖子了呢。',
          '呵呵，眼神完全被勾走了呢～',
        ],
        fever: [
          '呀啊♥ 太、太密集了！狐耳不能這樣一直摸…！',
          '唔嗯…！巫女服的帶子要被你扯鬆了啦…！',
          '好快…！再這樣連點下去，人家真的會受不了喔…♥',
          '身體好熱…狐火都要失控噴出來了…！',
          '討厭…！不要專挑這麼敏感的地方一直敲嘛…！',
        ],
        clear: [
          '哈啊…居然能把妖狐逼到腿軟…你贏了呢♥',
          '隨你怎麼摸都可以喔…只要別太粗魯就好…',
          '今晚這場遊戲，是你的勝利呢…來領賞吧？',
          '全身都軟掉了…你要負責抱我回去嗎？',
          '真是敗給你了…下次再來陪人家玩吧♥',
        ],
      }),
    },
    {
      id: 'lilith',
      name: '莉莉絲',
      title: '腹黑哥德小惡魔',
      personality: '病嬌壞笑、愛捉弄人',
      maxHpPerShield: 11500,
      maxShields: 3,
      backgroundImage: `${import.meta.env.BASE_URL}assets/enemies/lilith/bg.svg`,
      cgParts: makeParts('lilith'),
      poseSheet: makePoseSheet('lilith'),
      dialogues: makeDialogues('莉莉絲', {
        idle: [
          '嘻嘻…大哥哥的眼神好色喔，想被我的鐮刀勾住嗎？',
          '黑色蕾絲下面藏著什麼…贏了就給你看喔♥',
          '別抖嘛，我只是想把你的心跳聲永遠收藏起來而已。',
          '再靠近一點嘛～只要一瞬間我就讓你舒服到升天喔。',
          '哼哼，你的手指準備好要來取悅我了嗎？',
        ],
        perfect: [
          '痛痛痛…！你這傢伙居然真對女孩子下重手！？',
          '唔…！惡魔的角都要被震斷了啦，好過分！',
          '呀！束腰的綁帶差點崩開…你是不是故意的！',
          '可惡…剛才那下震得人家胸口好痛又好麻…',
          '記住了喔，這筆帳待會兒我要十倍討回來♥',
        ],
        late: [
          '嘻嘻，差點就切到你了呢，嚇壞了嗎？',
          '這麼勉強的格擋，是在對我撒嬌嗎？',
          '擦過裙擺的風好涼呀…再慢一點你就死定了喔。',
          '手忙腳亂的樣子真可愛，再多掙扎一點嘛！',
          '算你走運喔～下次我會瞄準更致命的地方。',
        ],
        miss: [
          '抓到你了♥ 現在你是我的專屬玩具囉！',
          '連小惡魔的鐮刀都躲不掉，真廢物呢～',
          '嘻嘻，剛才是不是偷看我的大腿才分心的？',
          '好大一個破綻！讓我好好品嚐你的哀鳴吧！',
          '反應太慢了啦，罰你被我踩在腳底喔♥',
        ],
        fever: [
          '呀啊！！不准一直戳小惡魔的翅膀根部啦！！',
          '等、等等！這個頻率太作弊了！要壞掉了！！',
          '唔…！哥德裙都要被震飛了…不許看裡面！！',
          '救命…大哥哥的手指像電動馬達一樣好可怕…！',
          '停手啦！再這樣下去我就要哭出來了喔…！',
        ],
        clear: [
          '嗚…明明我才是狩獵者，怎麼變成被玩壞的那一方…',
          '隨便你啦…要綁起來還是要欺負我都隨你便…',
          '哈啊…體力完全被榨乾了…你這個惡魔比我還可怕…',
          '下次見面…換我把你關起來好好調教喔…',
          '認輸了認輸了啦！快把手指拿開…',
        ],
      }),
    },
    {
      id: 'seraphina',
      name: '塞拉菲娜',
      title: '禁慾系墮落修女',
      personality: '表面聖潔、內心極度容易動搖',
      maxHpPerShield: 13000,
      maxShields: 3,
      backgroundImage: `${import.meta.env.BASE_URL}assets/enemies/seraphina/bg.svg`,
      cgParts: makeParts('seraphina'),
      poseSheet: makePoseSheet('seraphina'),
      dialogues: makeDialogues('塞拉菲娜', {
        idle: [
          '迷途的羔羊啊…你的眼神充滿了不潔的渴望呢。',
          '神明正在看著喔…所以請只注視著我一個人。',
          '這身修女服雖然保守，但你應該很想掀開看看吧？',
          '讓聖光洗滌你的罪孽…還是說，你想先玷污我呢？',
          '請別這樣直勾勾地盯著我的胸口禱告…',
        ],
        perfect: [
          '啊…！神聖的戒律…被你的力道震碎了…！',
          '唔嗯…！這種罪惡的酥麻感是怎麼回事…',
          '頭紗都要滑落了…請、請不要趁機靠近！',
          '好強的衝擊…修女的矜持快要守不住了…',
          '主啊…請原諒我此刻發出的奇怪聲音…',
        ],
        late: [
          '真是危險的試探呢…你差點就犯下大罪了。',
          '這麼勉強才接住，是在尋求寬恕嗎？',
          '我的聖袍都被你的氣流吹亂了…真是大膽。',
          '再慢一點點，懲罰就要降臨在你身上了喔。',
          '呼…請專心一點，別讓雜念干擾你的指尖。',
        ],
        miss: [
          '看來你的罪孽深重到連懺悔的機會都沒有了呢。',
          '乖乖跪下吧，讓我替你進行特別的「告解」♥',
          '眼神飄移到不該看的地方，就是這個下場喔。',
          '你已經無力反抗了…安心交給我吧。',
          '呵呵，被聖光包圍的感覺很舒服吧？',
        ],
        fever: [
          '主啊…！請阻止這雙不潔的手…呀啊！！',
          '太快了…！修女服的扣子要被震開了啦…！',
          '唔嗯…！在神殿裡發出這種聲音是不可以的…！',
          '不要一直碰那裡…身體已經奇怪起來了…！',
          '救、救命…聖潔的防線要徹底崩壞了…！',
        ],
        clear: [
          '哈啊…看來真正墮落的人，是我才對呢…',
          '頭紗都掉了…這副樣子就當作是我們之間的秘密吧。',
          '我輸了…現在你要對這位修女做什麼懺悔呢？',
          '全身都在發熱…神明大概不會原諒我了吧…',
          '隨你處置吧…我的身心都已經屬於你了…',
        ],
      }),
    },
    {
      id: 'akane',
      name: '茜',
      title: '元氣辣妹武鬥家',
      personality: '直率火辣、活力滿點',
      maxHpPerShield: 10500,
      maxShields: 3,
      backgroundImage: `${import.meta.env.BASE_URL}assets/enemies/akane/bg.svg`,
      cgParts: makeParts('akane'),
      poseSheet: makePoseSheet('akane'),
      dialogues: makeDialogues('茜', {
        idle: [
          '嘿！別一直盯著人家的運動背心看啦，要打就快來！',
          '熱身完畢！出汗之後整個身體超敏感的說～',
          '你看起來很強嘛！能跟上我的節奏嗎？',
          '拳頭硬了嗎？還是別的地方也跟著熱起來了？',
          '馬尾甩起來的時候超帥對吧！看招囉！',
        ],
        perfect: [
          '喔喔！！這下超有感！胸部震得超厲害的！',
          '痛快！居然能正面接住我的重拳，超猛！',
          '唔…力道直接透進來了，全身都起雞皮疙瘩！',
          '呀！運動背心差點被彈開啦，色狼！',
          '讚啦！就是要這種拳拳到肉的刺激感！',
        ],
        late: [
          '哇喔，差點就打中你了！反應還算不賴嘛！',
          '慢了一拍喔～再不專心就要被我KO了！',
          '擦過耳邊的拳風很燙吧？哈哈！',
          '好險好險，差點就讓你見紅了呢。',
          '這點程度只能算擦傷啦，再大力一點！',
        ],
        miss: [
          '哈哈！中招了吧！誰叫你要一直偷看人家！',
          '太慢太慢！這種反應速度怎麼陪我練拳啦！',
          '一發入魂！有沒有被我的魅力震暈啊？',
          '破綻超大！乖乖躺平認輸吧！',
          '連我一拳都接不住，今晚罰你幫我按摩全身喔！',
        ],
        fever: [
          '哇啊啊！！連環攻擊太犯規了吧！！',
          '好癢又好麻！不要一直戳人家的腰跟胸口啦！',
          '呀哈！汗水都要被你震飛出來了！！',
          '停、停一下！這個連點速度是怪物嗎！！',
          '唔嗯…！力氣都要被抽乾了，快住手啦！！',
        ],
        clear: [
          '哈啊…哈啊…完全輸給你了…你這雙手超可怕的…',
          '全身都是汗又軟綿綿的…你要負責帶我去沖澡喔？',
          '服了服了！今天這場對決超爽的啦！',
          '腿軟站不起來了…快扶我一把啦笨蛋！',
          '下次再來單挑！到時候我可不會這麼快倒下喔！',
        ],
      }),
    },
    {
      id: 'nyx',
      name: '妮克斯',
      title: '慵懶電馭駭客',
      personality: '三無微醺、賽博挑逗',
      maxHpPerShield: 11000,
      maxShields: 3,
      backgroundImage: `${import.meta.env.BASE_URL}assets/enemies/nyx/bg.svg`,
      cgParts: makeParts('nyx'),
      poseSheet: makePoseSheet('nyx'),
      dialogues: makeDialogues('妮克斯', {
        idle: [
          '系統偵測到你的視線…正在掃描我的敏感區域。',
          '好麻煩…早點解決你，我還要回去睡覺。',
          '這件緊身機甲服透氣性很差…已經開始流汗了。',
          '要跟我連線嗎？神經同步可是很刺激的喔…',
          '光刃預熱完成…你的心跳也同步加速了呢。',
        ],
        perfect: [
          '警告…衝擊過載…胸口模組正在劇烈震動…',
          '唔…直接駭進我的防禦核心了嗎…好麻…',
          '神經回饋太強了…護目鏡都起霧了啦…',
          '錯誤…為什麼被彈開的時候，快感指數會飆升…',
          '系統過熱…請停止這種精準的暴力接觸…',
        ],
        late: [
          '延遲了 120 毫秒…差點就被我切開了喔。',
          '勉強同步成功…你的手指很拚命呢。',
          '擦身而過的光子溫度…有點燙對吧？',
          '反應速度及格邊緣…下次可沒這種好運。',
          '唔…差一點就完成物理接觸了。',
        ],
        miss: [
          '目標反應超時…已成功侵入你的防線♥',
          '連光刃都躲不掉，你的硬體需要升級了呢。',
          '抓到了…現在我要改寫你的身體指令囉。',
          '破綻百出…是因為看著我的大腿發呆嗎？',
          '系統判定：你已經完全屬於我了。',
        ],
        fever: [
          '警報！！連點頻率超過上限…模組要過載了…！！',
          '呀啊…！觸覺感應器全部爆表了啦…快停下！',
          '唔嗯…！緊身衣要被高頻震動扯裂了…！',
          '系統崩潰中…身體控制不住地一直晃…！',
          '不要再輸入了…腦袋一片空白了啦…！！',
        ],
        clear: [
          '系統關機中…這場連線…意外地很舒服呢…',
          '輸了…隨你怎麼讀取我的資料都可以喔…',
          '電力耗盡…暫時動彈不得，請輕一點對待我…',
          '你的手指…比任何駭客程式都還要危險呢…',
          '下次登入…換我來反客為主喔…',
        ],
      }),
    },
    {
      id: 'meiling',
      name: '美鈴',
      title: '溫柔腹黑中華娘',
      personality: '笑裡藏刀、旗袍魅惑',
      maxHpPerShield: 11500,
      maxShields: 3,
      backgroundImage: `${import.meta.env.BASE_URL}assets/enemies/meiling/bg.svg`,
      cgParts: makeParts('meiling'),
      poseSheet: makePoseSheet('meiling'),
      dialogues: makeDialogues('美鈴', {
        idle: [
          '哎呀，客官一直盯著人家的旗袍開衩看，真失禮呢～',
          '這把折扇後面，可是藏著讓您腿軟的秘密喔。',
          '春宵苦短，不如就讓小女子好好「招待」您吧？',
          '別看我笑得溫柔，出招可是很狠的喔～',
          '旗袍的盤扣可是很脆弱的，可別太粗魯喔♥',
        ],
        perfect: [
          '呀啊…客官的力氣真大，盤扣差點就崩開了呢！',
          '唔…這股暗勁直接透進身體裡了…好深…',
          '不愧是小女子看上的人，這下震得人家都酥了…',
          '哎呀…折扇被彈飛的時候，胸口好晃喔♥',
          '好厲害的手法…讓人家越來越想要你了呢。',
        ],
        late: [
          '差一點點就掃到您了呢，真是驚險～',
          '這麼勉強才接住，是捨不得傷了人家嗎？',
          '扇風吹起旗袍下擺的時候，您看到了什麼呢？',
          '再慢半拍，客官今晚就走不出這扇門囉。',
          '呵呵，急忙格擋的樣子也很可愛呢。',
        ],
        miss: [
          '抓到您囉～這下您可要乖乖聽小女子的話了♥',
          '眼睛都直了呢，旗袍有這麼好看嗎？',
          '太慢了喔，我的指尖都已經點到您的穴道了。',
          '連這一扇都躲不掉，看來體力還需要再鍛鍊呢～',
          '破綻好大呀，讓我好好疼愛您一下吧♥',
        ],
        fever: [
          '呀啊♥ 客官的手指…怎麼可以這麼快…！！',
          '旗袍的盤扣真的要全開了啦…不要一直點那裡！',
          '唔嗯…！這種連續的衝擊…腰都要軟掉了…！',
          '等、等一下…喘不過氣來了…太欺負人了啦！',
          '再這樣下去…小女子就要徹底淪陷了喔…♥',
        ],
        clear: [
          '哈啊…哈啊…小女子認輸了，今晚就隨客官處置吧♥',
          '旗袍都被弄亂了…您可要負起責任喔？',
          '真是敗給您的指法了…全身都軟綿綿的…',
          '這場比試您贏了…獎賞就是小女子本人喔♥',
          '稍微休息一下…待會兒再繼續吧？',
        ],
      }),
    },
    {
      id: 'camille',
      name: '卡蜜兒',
      title: '病嬌茶會大小姐',
      personality: '優雅病嬌、佔有慾強',
      maxHpPerShield: 12500,
      maxShields: 3,
      backgroundImage: `${import.meta.env.BASE_URL}assets/enemies/camille/bg.svg`,
      cgParts: makeParts('camille'),
      poseSheet: makePoseSheet('camille'),
      dialogues: makeDialogues('卡蜜兒', {
        idle: [
          '歡迎來到我的茶會♥ 你的視線只能留給我一個人喔。',
          '如果敢看別的女人，我就用這把刺劍把你鎖起來。',
          '這件薔薇洋裝…可是為了讓你著迷才穿上的呢。',
          '喝一口紅茶吧，裡面加了讓你離不開我的魔法喔♥',
          '來吧，用你的指尖來取悅這位大小姐吧。',
        ],
        perfect: [
          '呀啊…！好粗暴…但這種被強硬對待的感覺好棒♥',
          '唔嗯…！洋裝的荷葉邊都被震亂了，你好壞…',
          '居然能徹底接下我的刺劍…越來越想獨佔你了！',
          '好麻…胸口跟心臟都在為你劇烈跳動呢♥',
          '再多用點力也沒關係喔…只要你的眼裡只有我！',
        ],
        late: [
          '差點就刺穿你了呢…這樣你就會永遠屬於我了吧？',
          '好險好險，還沒喝完紅茶可不能先倒下喔。',
          '擦過臉頰的劍氣很冷吧？我的懷抱可是很溫暖的喔。',
          '再慢一點點，你就要被綁在茶會的椅子上了呢。',
          '哼哼，掙扎的樣子真是迷人極了。',
        ],
        miss: [
          '太好了♥ 這下你終於哪裡都去不了了！',
          '連大小姐的刺劍都躲不掉，乖乖當我的寵物吧？',
          '破綻百出呢…是因為太喜歡我所以失神了嗎？',
          '抓到了喔～今晚我們就在這座薔薇園度過吧♥',
          '真可惜，你的身體已經被我標記了呢。',
        ],
        fever: [
          '呀啊♥ 好喜歡…再快一點…不要停下來！！',
          '洋裝都要被撕破了…！但這種觸感好舒服…！',
          '唔嗯…！大小姐的矜持要被你徹底點碎了啦…♥',
          '不要停…繼續這樣一直碰我…只能碰我喔！',
          '呀…！全身都在發抖了…你真是個罪惡的男人！',
        ],
        clear: [
          '哈啊…被你徹底征服了…那現在換你永遠陪著我吧♥',
          '洋裝亂七八糟的…這副樣子只屬於你一個人喔。',
          '輸給你我一點也不甘心…反而覺得好幸福呢♥',
          '快抱緊我…大小姐現在已經站不起來了啦…',
          '既然贏了我，這輩子都不准逃跑喔♥',
        ],
      }),
    },
    {
      id: 'freya',
      name: '芙蕾雅',
      title: '高冷北歐女武神',
      personality: '冷豔威嚴、反差極大',
      maxHpPerShield: 14000,
      maxShields: 3,
      backgroundImage: `${import.meta.env.BASE_URL}assets/enemies/freya/bg.svg`,
      cgParts: makeParts('freya'),
      poseSheet: makePoseSheet('freya'),
      dialogues: makeDialogues('芙蕾雅', {
        idle: [
          '凡人，竟敢用這種放肆的眼神仰望女武神？',
          '能接下我長槍的人，才有資格觸碰我的戰甲。',
          '別以為這點寒意就能掩蓋你滾燙的視線。',
          '我的龍鱗戰甲緊貼著肌膚…你想試著擊碎它嗎？',
          '拿出你所有的覺悟，否則就跪伏在我的腳邊。',
        ],
        perfect: [
          '什…！？凡人竟能將我的神槍震開…！',
          '唔…！這股震盪穿過戰甲直擊深處了…！',
          '可惡…高冷的面具差點因為這一下而崩裂…',
          '別、別以為震動了我的胸甲就算贏了！',
          '這股灼熱的力道…竟然讓女武神感到了戰慄…',
        ],
        late: [
          '僅差毫釐…凡人的求生意志倒是不弱。',
          '勉強接下這一擊，你的手臂在發抖了吧？',
          '擦身而過的神威，應該讓你體會到差距了。',
          '下次若再慢上半拍，就沒有補救的機會了。',
          '還算有點膽識，但這還遠遠不夠。',
        ],
        miss: [
          '這就是挑戰神威的代價…跪下吧，凡人。',
          '眼神如此迷離，是被女武神的姿態懾服了嗎？',
          '太慢了。你的靈魂已經被我的長槍鎖定了。',
          '連這一擊都無法格擋，真是令人失望的對手。',
          '乖乖臣服吧，我會賜予你溫柔的終結。',
        ],
        fever: [
          '唔…！！凡人竟敢如此放肆地連續觸碰…！！',
          '住手…！龍鱗戰甲的束縛要被震開了…！',
          '呀啊…！這種失態的聲音…怎麼會從我口中發出…！',
          '太快了…！女武神的驕傲正在一點點融化…！',
          '快停下…不要再逼迫這麼敏感的地方了…！！',
        ],
        clear: [
          '哈啊…我竟然會敗給一名凡人…太羞恥了…',
          '戰甲已經破碎…你想對這位敗北的女武神做什麼？',
          '我的傲慢被你徹底擊碎了…任憑你發落吧。',
          '全身毫無氣力…請不要用那種勝利者的眼神看我…',
          '既然贏了我，就好好負起責任吧，我的勇者。',
        ],
      }),
    },
    {
      id: 'chloe',
      name: '克洛伊',
      title: '小惡魔系女僕長',
      personality: '表面恭敬、暗中超毒舌挑逗',
      maxHpPerShield: 10000,
      maxShields: 3,
      backgroundImage: `${import.meta.env.BASE_URL}assets/enemies/chloe/bg.svg`,
      cgParts: makeParts('chloe'),
      poseSheet: makePoseSheet('chloe'),
      dialogues: makeDialogues('克洛伊', {
        idle: [
          '主人，您的視線一直在人家白色的圍裙上打轉呢♥',
          '身為女僕，幫主人「發洩壓力」也是分內之事喔？',
          '這對貓耳髮箍很可愛對吧？但我的匕首可不溫柔喔。',
          '主人要是輸了，今晚就得乖乖聽女僕的命令囉～',
          '請別客氣，儘管對我這身女僕裝出手吧♥',
        ],
        perfect: [
          '呀啊…！主人剛才那下好用力，圍裙都要飛起來了！',
          '唔嗯…！主人的技術居然這麼好…人家腿都軟了…',
          '討厭啦，震得這麼厲害，女僕的髮箍都要歪掉了♥',
          '好麻…被主人正面壓制的感覺意外地不壞呢…',
          '主人再這樣用力下去，人家真的要服侍不了您囉…',
        ],
        late: [
          '哎呀，主人反應慢了一拍呢，差點就受傷了喔？',
          '這麼勉強才接住，是在向女僕撒嬌嗎？',
          '擦過裙擺的風好涼呀…主人看見不該看的東西了嗎？',
          '再不專心一點，就要接受女僕長的特別處罰囉♥',
          '勉強過關呢，下次請再準確一點喔，主人。',
        ],
        miss: [
          '抓到您了，主人♥ 現在換我來「照顧」您囉～',
          '眼神飄去哪裡了？女僕的裙底可不是免費看的喔。',
          '太慢了喔主人，連女僕的匕首都躲不掉嗎？',
          '看來主人很需要女僕長的好好管教呢♥',
          '破綻百出呢…今晚您就乖乖交給我擺布吧。',
        ],
        fever: [
          '呀啊♥ 主人！手速這麼快是要對女僕做什麼啦！！',
          '等一下…！女僕裝的蕾絲邊要被震散了…！！',
          '唔嗯…！貓耳…不要一直觸碰這麼敏感的地方啦…！',
          '主、主人太壞了…這樣連點人家真的會受不了…♥',
          '停手…再這樣下去女僕長就要當場腿軟了啦…！！',
        ],
        clear: [
          '哈啊…主人果然好強…人家完全被您征服了♥',
          '女僕裝都亂七八糟了…接下來就是特別服務時間嗎？',
          '既然主人贏了，今天一整晚都隨您使喚喔♥',
          '全身都軟掉了…請主人抱我去房間休息吧…',
          '真是敗給您了呢，我最喜歡的主人♥',
        ],
      }),
    },
  ];
}

export function createDefaultConfig(): GameConfig {
  return {
    activeEnemyId: 'isolde',
    stylePrompt: DEFAULT_STYLE_PROMPT,
    enemies: createDefaultEnemies(),
  };
}

export function getActiveEnemy(config: GameConfig): EnemyProfile {
  return config.enemies.find((e) => e.id === config.activeEnemyId) ?? config.enemies[0];
}

const DB_NAME = '2dshaking_assets_db_v2';
const STORE_NAME = 'config_store';
const CONFIG_KEY = 'active_game_config_v2';
const CUSTOM_DEFAULT_KEY = 'custom_default_game_config_v2';
const CHANNEL_NAME = '2dshaking_config_sync_v2';

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export async function loadDefaultConfig(): Promise<GameConfig> {
  const defaults = createDefaultConfig();
  try {
    const db = await openDb();
    return await new Promise((resolve) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const req = tx.objectStore(STORE_NAME).get(CUSTOM_DEFAULT_KEY);
      req.onsuccess = () => {
        const saved = req.result as Partial<GameConfig> | undefined;
        if (!saved || !Array.isArray(saved.enemies) || saved.enemies.length === 0) {
          resolve(defaults);
          return;
        }
        const mergedEnemies = defaults.enemies.map((def) => {
          const found = saved.enemies?.find((s) => s.id === def.id);
          if (!found) return def;
          return {
            ...def,
            ...found,
            cgParts: { ...def.cgParts, ...(found.cgParts ?? {}) },
            dialogues: { ...def.dialogues, ...(found.dialogues ?? {}) },
          };
        });
        resolve({
          activeEnemyId: saved.activeEnemyId ?? defaults.activeEnemyId,
          stylePrompt: saved.stylePrompt ?? defaults.stylePrompt,
          enemies: mergedEnemies,
        });
      };
      req.onerror = () => resolve(defaults);
    });
  } catch {
    return defaults;
  }
}

export async function saveAsDefaultConfig(config: GameConfig): Promise<void> {
  const db = await openDb();
  const snapshot = structuredClone(config);
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).put(snapshot, CUSTOM_DEFAULT_KEY);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function loadGameConfig(): Promise<GameConfig> {
  const defaults = await loadDefaultConfig();
  try {
    const db = await openDb();
    return await new Promise((resolve) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const req = store.get(CONFIG_KEY);
      req.onsuccess = () => {
        const saved = req.result as Partial<GameConfig> | undefined;
        if (!saved || !Array.isArray(saved.enemies) || saved.enemies.length === 0) {
          resolve(defaults);
          return;
        }
        // 合併確保 10 位預設敵人皆存在
        const mergedEnemies = defaults.enemies.map((def) => {
          const found = saved.enemies?.find((s) => s.id === def.id);
          if (!found) return def;
          return {
            ...def,
            ...found,
            cgParts: { ...def.cgParts, ...(found.cgParts ?? {}) },
            dialogues: { ...def.dialogues, ...(found.dialogues ?? {}) },
          };
        });
        resolve({
          activeEnemyId: saved.activeEnemyId ?? defaults.activeEnemyId,
          stylePrompt: saved.stylePrompt ?? defaults.stylePrompt,
          enemies: mergedEnemies,
        });
      };
      req.onerror = () => resolve(defaults);
    });
  } catch {
    return defaults;
  }
}

export async function saveGameConfig(config: GameConfig): Promise<void> {
  const db = await openDb();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).put(config, CONFIG_KEY);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });

  if (typeof BroadcastChannel !== 'undefined') {
    const bc = new BroadcastChannel(CHANNEL_NAME);
    bc.postMessage({ type: 'CONFIG_UPDATED' });
    bc.close();
  }
}

export function subscribeConfigUpdates(onUpdate: () => void): () => void {
  if (typeof BroadcastChannel === 'undefined') return () => {};
  const bc = new BroadcastChannel(CHANNEL_NAME);
  bc.onmessage = (e) => {
    if (e.data?.type === 'CONFIG_UPDATED') {
      onUpdate();
    }
  };
  return () => bc.close();
}

export function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
}
