# 2D 豎屏節奏格擋 Web 遊戲開發規格書 (2D Shaking)

本文件為手機優先（Mobile-First）豎屏 Web 瀏覽器遊戲之完整技術與企劃規格書。玩家需透過精準點擊收縮圓環進行格擋與反擊，累積有效次數並於每輪結束後進入 Fever Time 連續輸出傷害。

---

## 1. 畫面佈局與 UI 層級 (9:16 豎屏規範)

整體採用 **9:16 固定比例容器置中**（桌機瀏覽器兩側留黑邊或模糊延伸背景；手機端滿版適配 `100dvh`，避開 iOS/Android 安全區域 `env(safe-area-inset-*)`）。

### UI 層級結構（由上至下）

| 區塊 | 對應元素 | 規格說明 |
| :--- | :--- | :--- |
| **Top HUD** | 敵人頭像、名稱、HP 條、全螢幕鈕 | HP 條需含延遲扣血殘影（白條/紅條緩降效果）；右側按鈕支援 Fullscreen API 切換。 |
| **Phase Bar** | 護盾 / 階段標記 | 顯示敵人當前階段數（如 3 個綠色盾牌），每破一條血扣 1 盾，歸零後擊敗或切換下一位敵人。 |
| **Buff 列** | 魔力 2 倍 / 自動格擋 / 魔力 10 倍 | 3 顆主動增益按鈕（Web 獨立版可改為 CD 冷卻、魔力消耗或每日次數，無需強制接廣告 SDK）。 |
| **對話氣泡** | 敵人動態台詞框 | 根據玩家表現即時切換嘲諷/驚訝/慌張台詞（支援打字機效果或即時彈出）。 |
| **Main Stage** | 背景 + 美少女立繪 + QTE 圓環層 | 佔畫面約 65% 高度。立繪具備呼吸微動、攻擊前搖、受擊震動與部位物理晃動（2D Shaking）。 |
| **10 格進度條** | 10 個攻擊節點序列 + 底部進度條 | 紀錄當前回合 1~10 次攻擊的判定結果（成功/失敗/大招），第 10 格為 Fever 觸發標記。 |
| **Bottom Nav** | 商店 / 獎勵 / 排行榜（3 圖示） | 對應升級系統、每日成就、戰績紀錄彈窗（開啟時暫停戰鬥計時）。 |
| **Footer** | 底部預留區（選用） | 原型為廣告 Banner 位，Web 版可改為版本資訊、連擊統計或直接隱藏釋放可視空間。 |

---

## 2. 核心戰鬥機制與數學模型

每輪戰鬥由 **「防禦階段（10 次攻擊機會）」** 與 **「Fever Time（連續點擊階段）」** 交替循環。

### 2.1 防禦階段：雙圓收縮 QTE 判定

畫面上隨機安全區域（避開 Top HUD 與 10 格進度條）生成一個攻擊目標：
* **內圓（固定半徑 $R_{in}$）**：建議值 `44px ~ 52px`（符合手機拇指舒適點擊熱區）。
* **外圓（初始半徑 $R_{out\_0}$）**：建議為 $R_{in} \times 2.6$，於持續時間 $T_{shrink}$（依敵人攻速，如 `0.9s ~ 1.4s`）內線性或緩動（Ease-In）向內收縮，直到半徑縮為 `0` 或略小於 $R_{in}$ 後消失（視為 Miss）。

#### 判定邏輯（以玩家點擊瞬間的外圓半徑 $r$ 與內圓半徑 $R_{in}$ 計算）

1. **完美重合區（Perfect）**：
   * 條件：$|r - R_{in}| \le \epsilon$（容錯閾值 $\epsilon$ 建議 `4px ~ 6px`）
   * 效果：觸發 **完美格擋 / 完美大招**（100% 減傷 + 額外反擊傷害 + 特殊音效與螢幕微震），計為 **1 次有效攻擊**（+1 秒 Fever 時間）。
2. **外圓尚未到達內圓（Early：$r > R_{in} + \epsilon$）**：
   * 依距離比例衰減效果：
     $$\text{效果比例} = \max\left(0,\; 1 - \frac{r - R_{in}}{R_{out\_0} - R_{in}}\right)$$
   * 可再切分區間：例如比例 $\ge 0.7$ 為 `Good`（計入有效攻擊，減傷 70%），低於 `0.7` 為 `Early / Weak`（格擋失敗或僅減傷 30%，不計入有效攻擊，或依遊戲難度決定是否給 Fever 時間）。
3. **外圓已進入內圓內（Late / Inside：$0 < r < R_{in} - \epsilon$）**：
   * **依需求規則：「若外圓在內圓裡點擊後算是一次有效攻擊」**。
   * 只要在 $r$ 歸零前點擊且落在 $0 < r < R_{in} - \epsilon$ 區間內，必定判定為 **有效攻擊**（+1 秒 Fever 時間），但格擋/傷害效果依比例遞減：
     $$\text{效果比例} = \frac{r}{R_{in}}$$
   * 例：$r = 0.8 R_{in}$ 時獲得 80% 格擋/反擊效果；$r = 0.2 R_{in}$ 時僅獲得 20% 效果，但仍保底獲得 1 秒 Fever Time。
4. **未點擊或縮放歸零（Miss）**：
   * 判定受擊（HP 減少或護盾受損，螢幕紅閃），不計入有效攻擊（+0 秒 Fever 時間），10 格進度條該格顯示紅色斜線叉號。

> **設計細節建議**：外圓縮至 $R_{in}$ 內部時，建議將外圓顏色由「白/金」轉為「橘/紅警告色」，給玩家明確的視覺回饋「已經過了完美點，但還來得及補救成有效攻擊」。

---

### 2.2 10 格進度條與特殊節點

對應截圖下方的 10 格進度條，可混合不同節點增加節奏變化：
* **一般盾牌格（預設）**：標準格擋反擊。
* **菱形特殊格（如第 4 格）**：敵人發動重擊或必殺前搖，完美格擋時觸發「完美大招」（造成大量反擊傷害，並額外給予 `+2 秒` Fever 時間或雙倍積分）。
* **第 10 格（火焰圖示）**：防禦階段最後一擊，結算後立即轉場進入 Fever Time。

---

### 2.3 Fever Time（狂熱連點階段）

* **時間計算**：
  $$T_{fever} = \text{有效攻擊次數} \times 1.0\text{ 秒} \quad (+ \text{特殊節點加成})$$
  * 若 10 次全數 Miss（$T_{fever} = 0$）：跳過 Fever Time，敵人進行嘲諷台詞後直接進入下一輪 10 連擊（或玩家承受懲罰傷害）。
* **玩法與互動**：
  * 畫面中央顯示倒數計時器與連擊數（Combo）。
  * 玩家可 **多指或單指快速連續點擊畫面任意位置**（建議不限單一圓圈，全螢幕皆為有效點擊熱區，增強爽感）。
  * 每次點擊觸發：
    * 斬擊/魔力特效（從點擊座標噴發粒子與傷害數字浮動）。
    * 敵人即時受擊震動 + **2D 物理晃動（Shaking/Jiggle）** + 表情切換為咬牙/受創/羞恥差分。
    * 扣除敵人 HP；若歸零則觸發破盾/擊敗演出。
* **傷害公式建議**：
  $$\text{單次點擊傷害} = \text{基礎攻擊力} \times \text{魔力倍率} \times \left(1 + \min(\text{Combo} \times 0.02,\; 1.0)\right)$$
  （魔力倍率來自上方「魔力 2 倍」「魔力 10 倍」Buff）。

---

## 3. 技術選型與「2D Shaking」實現方案

若只用純 HTML/CSS DOM 操作大量圓環縮放與圖片震動，在手機瀏覽器極易掉幀且觸控延遲明顯。建議技術架構如下：

### 3.1 渲染引擎
* **推薦方案**：**PixiJS (WebGL 2D) + HTML/CSS UI Overlay**（或輕量級原生 HTML5 `<canvas>` 2D + OffscreenCanvas）。
  * **Canvas / PixiJS 負責**：背景視差、美少女立繪分層渲染、受擊閃白（ColorMatrix / Tint）、2D 晃動變形、QTE 雙圓、斬擊粒子、浮動傷害數字。
  * **DOM/UI 層負責**：頂部血條、Buff 按鈕、對話氣泡、進度條、彈窗（使用 CSS Flexbox/Grid 與 Tailwind 或原生 CSS，文字銳利好維護）。

### 3.2 2D 立繪晃動與受擊表現（2D Shaking 實作層次）
依美術資源多寡，提供三種實作等級：
1. **L1（純靜態圖 + 程式動態，開發最快）**：
   * 準備 `立繪(正常/攻擊/受擊)` 2~3 張 PNG。
   * 受擊時以 `Canvas` 執行 **Damped Spring（阻尼彈簧）位移 + 微幅縮放形變（Squash & Stretch）**，搭配局部遮罩或 Mesh 網格頂點偏移，模擬胸部/裙襬/頭髮的物理回彈。
2. **L2（部位分層 PNG + 彈簧物理，推薦性價比最高）**：
   * 將立繪拆為：底層身體、頭部/表情差分、武器手臂、可晃動部位（頭髮、服飾配件、胸甲/胸部）。
   * 每個獨立圖層綁定一組 2D 彈簧物理參數（剛度 $k$、阻尼 $c$），點擊時施加隨機向量衝量，產生極自然的二次晃動效果。
3. **L3（Spine 2D / Live2D Web SDK）**：
   * 匯出 `.skel` / `.json` 骨骼動畫，直接播放 `attack`、`hit`、`idle` 動畫並以物理外掛驅動晃動，品質最佳但美術成本最高。

---

## 4. 系統狀態機 (State Machine)

```text
[LOADING] ──(資產載入完成)──> [READY / IDLE]
                                  │
                                  ▼ (點擊開始 / 自動開戰)
                        [GUARD_PHASE (Round 1~10)] ◄──┐
                           │              │           │
                   (玩家點擊圓環)    (時間歸零 Miss)    │
                           │              │           │
                           ▼              ▼           │
                      [JUDGE_RESOLVE] ────┴──(Round < 10)
                           │
                      (Round == 10 結算)
                           │
                ┌──────────┴──────────┐
         (有效攻擊 > 0)         (有效攻擊 == 0)
                │                     │
                ▼                     ▼
          [FEVER_TIME]          [TAUNT / PENALTY]
                │                     │
        (時間歸零或破盾)              │
                └──────────┬──────────┘
                           ▼
                 [CHECK_VICTORY_OR_NEXT]
```

---

## 5. 手機 Web 體驗優化與常見坑點 (必看建議)

這幾項是網頁端做節奏/點擊類遊戲最容易踩的坑，開發時應直接納入底層：

1. **觸控零延遲與防縮放**：
   * 放棄 `click` 事件（部分手機瀏覽器有延遲或雙擊縮放干擾），全面改用 **`pointerdown`** 事件處理 QTE 與 Fever 連點。
   * CSS 必加：`touch-action: manipulation;` 與 `user-select: none;`、`-webkit-touch-callout: none;`（防止長按彈出圖片儲存選單）。
   * Viewport 設定：`width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no, viewport-fit=cover`。
2. **高刷新率螢幕（120Hz）與 Delta Time**：
   * 手機現在普遍有 90Hz/120Hz 螢幕，絕不可用 `frameCount` 算收縮速度！
   * 所有動畫與圓環半徑必須完全基於 `performance.now()` 的高精度時間差 `dt` 計算：
     $$r(t) = R_{out\_0} \times \left(1 - \frac{t - t_{start}}{T_{shrink}}\right)$$
3. **手機音頻自動播放限制 (AudioContext Unlock)**：
   * iOS Safari 與 Chrome 禁止未經互動的音效播放。
   * 務必在遊戲首頁設計一個「點擊開始 / 進入戰鬥」按鈕，在該次 `pointerdown` 事件中 `resume()` Web Audio API 的 `AudioContext`，之後的格擋音效、斬擊聲與 BGM 才能零延遲觸發（建議使用 **Howler.js** 或原生 Web Audio Buffer，不要用 `<audio>` 標籤連播，會卡頓）。
4. **Fever Time 連點器防呆與多指觸控**：
   * 透過 `event.pointerId` 支援雙指交替連點（手機節奏遊戲極佳體驗），但需設定合理的單幀或每秒點擊上限（例如每秒最多採計 `20~25` 次點擊），避免觸控異常或外掛腳本直接秒殺 Boss。
5. **觸覺回饋 (Haptics)**：
   * 在支援的 Android Chrome 環境，於「完美格擋」與「Fever Time 暴擊」時呼叫 `navigator.vibrate(15)` 輕微震動，打擊感會大幅提升（iOS Safari 不支援此 API，需做好特性檢測與靜默降級）。
6. **切背景暫停 (Page Visibility API)**：
   * 監聽 `document.visibilitychange`，當玩家切換 App 或鎖屏時自動暫停遊戲迴圈與計時器，避免回來時 `dt` 暴衝導致直接判輸。

---

## 6. 建議專案目錄結構 (Vite + TypeScript)

若以現代化輕量架構開發，推薦使用 **Vite + TypeScript**（無需重型框架即可快速打包佈署至靜態空間）：

```text
2dshaking/
├── README.md               # 本規格書
├── index.html              # 豎屏 Viewport 與基礎容器
├── public/
│   └── assets/
│       ├── characters/     # 美少女立繪、表情與分層圖素
│       ├── bg/             # 戰鬥背景
│       ├── ui/             # 框體、盾牌、圖示
│       └── audio/          # 格擋、斬擊、Perfect、BGM (mp3/ogg)
└── src/
    ├── main.ts             # 入口與全域事件綁定 (防縮放/Visibility)
    ├── core/
    │   ├── GameLoop.ts     # rAF 主迴圈與高精度時間管理
    │   ├── AudioManager.ts # Web Audio 預載與零延遲音效池
    │   └── StateMachine.ts # 戰鬥狀態流轉
    ├── gameplay/
    │   ├── QTEManager.ts   # 雙圓生成、收縮計算與比例判定
    │   ├── FeverManager.ts # Fever 計時、多指點擊與傷害計算
    │   └── BuffManager.ts  # 魔力倍率、自動格擋邏輯
    ├── render/
    │   ├── StageCanvas.ts  # Canvas/PixiJS 渲染與粒子系統
    │   └── JigglePhysics.ts# 2D 阻尼彈簧晃動物理計算
    └── ui/
        └── HudController.ts# 血條、10格進度條、對話氣泡 DOM 更新
```

---

## 7. 下一步實作建議

1. **MVP 原型驗證（Phase 1）**：先用幾何色塊與佔位圖實作 `QTEManager` + `FeverManager` + `JigglePhysics`，確保手機觸控判定手感與 10 格轉場節奏順暢。
2. **視覺與音效強化（Phase 2）**：套用美少女分層立繪、受擊閃白、斬擊粒子與 Web Audio 音效，並調校 2D 彈簧阻尼參數。
3. **周邊系統（Phase 3）**：補齊上方 3 個 Buff 按鈕功能（自動格擋、魔力 2x/10x）、敵人台詞表（JSON 配置）與 LocalStorage 戰績存檔。
