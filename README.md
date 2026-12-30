# 2D 豎屏節奏格擋 × 單字戰鬥 Web 遊戲 (2D Shaking)

本專案為手機優先（Mobile-First）9:16 豎屏 Web 瀏覽器遊戲，結合 **TOEIC 5000 單字測驗**、**節奏雙圓 QTE 格擋反擊**、**Fever Time 連點輸出** 與 **5×4 整張立繪局部網格變形（2D Shaking）**，並內建完整的後台管理中心與 AI 生圖 Prompt 匯出工具。

---

## 1. 快速啟動

```bash
npm install
npm run dev      # 啟動開發伺服器 (Vite)
npm run build    # TypeScript 檢查與生產打包 (tsc && vite build)
npm run preview  # 預覽打包結果
```

- **前台遊戲**：`/`（`index.html`）
- **後台管理中心**：`/admin.html`（支援即時透過 `BroadcastChannel` 同步至前台）

---

## 2. 本階段核心實作成果

### 2.1 前台遊戲畫面與 UI 佈局（9:16 豎屏）
- **Top HUD**：敵人名稱、HP 條（含延遲扣血殘影）、護盾階段標記、全螢幕切換、以及上方 **人物對白氣泡**（`#reply-bubble`，顯示 3 秒自動消失，新對話觸發時立即覆蓋並重新計時）。
- **Main Stage（`<canvas>`）**：
  - 敵人基準站位下調並對齊最下方功能列上方（`maxBottomY = height * 0.92`），確保攻擊放大時不遮擋或低於功能列。
  - **5×4（20 格）整張立繪局部網格變形**：`StageCanvas` 預先切格快取 20 格動作，依 `JigglePhysics` 阻尼彈簧物理驅動胸部、左右髮束與裙襬的網格頂點偏移。
  - **攻守動態縮放與部位對應**：
    - `attack` 行為：隨機播放 `attackTop` / `attackMiddle` / `attackBottom`（破甲時自動切換 `*_broken`），縮放倍率 **×1.3** 呈現向前突進攻擊感。
    - `hurt` 行為：依點擊或按鍵高度（上 / 中 / 下位）播放 `hurtTop` / `hurtMiddle` / `hurtBottom`（破甲時自動切換 `*_broken`），縮放倍率 **÷1.1** 呈現向後退縮受擊感。
- **題目對話框（`.question-box`）**：位於答案選項下方、10 格招式記錄上方，採與選項相同透明度的深藍圓角方框（`rgba(15, 23, 42, 0.84)`）。
- **Bottom HUD**：10 格攻防進度條 + 底部功能列（`📚 單字難度`、`📊 戰績`、`🔄 重置`、`🔊 音效`）。

### 2.2 核心戰鬥、TOEIC 5000 單字與鍵盤操控
- **雙圓收縮 QTE + 單字測驗**：
  - 每題從 TOEIC 5000 題庫依目前難度（`Lv.1 ~ Lv.10`）抽題，單字累計答對 **5 次** 發動終極大招並標記畢業（不再重複出現）。
  - 支援 **滑鼠 / 觸控點擊** 畫面 3 個選項圓環，也支援 **鍵盤操控**：
    - `A` / `←`：左選項
    - `W` / `↑`：中/上選項
    - `D` / `→`：右選項
  - **Fever Time**：上述按鍵於 Fever Time 期間皆視同點擊攻擊（並依按鍵對應上/中/下受擊反應）。

### 2.3 戰績系統與角色解鎖
- 點擊底部「**📊 戰績**」開啟戰績與角色解鎖彈窗（開啟時自動暫停戰鬥）：
  - **🛡️ 敵人解鎖分頁**：初始僅解鎖 **伊索德**；隨累計答對題數或單字精熟畢業數自動解鎖其餘角色（共 10 位）。已解鎖角色可直接點擊「⚔️ 出戰」切換挑戰，勝利後的下一戰隨機池亦僅從已解鎖角色中抽選。
  - **📖 各單字戰績分頁**：顯示作答過的單字英文、中文、難度、答對進度（`✓ X/5`）、錯誤次數（`✕ Y`）與畢業標記（`🎓`），並提供 **`全部`、`Lv.1 ~ Lv.10` 難度篩選按鈕（含各難度完成率 `%`）**。

### 2.4 後台管理中心（`admin.html`）與 5×4 AI 立繪工作流
- **統一採用 5×4（20 格、`4000×4096`，單格固定寬 `800px` × 高 `1024px`）立繪規格**：移除舊版 3×2 切換與「停用並切回 8 層」按鈕。前台 `StageCanvas` 依單格長寬比（`800/1024`）等比繪製並啟用 `imageSmoothingQuality = 'high'`，避免直向立繪壓扁或手機高 DPI 螢幕模糊；匯入與切圖時皆支援 `#00FF00` 綠幕自動去背（或直接使用透明 RGBA PNG），並可即時調整整體縮放、垂直偏移與胸部熱區 Y。
- **「🎨 畫風與故事主軸」分頁**：內建 `DEFAULT_STYLE_PROMPT`（日式賽璐璐美少女畫風、奇幻學園決鬥世界觀、`800×1024` 單格 / `4000×4096` 合併透明 RGBA 輸出與綠幕規範），可編輯、儲存至 IndexedDB 與還原預設。
- **「📋 複製 AI 生圖 Prompt」**：匯出時自動整合 **全局畫風提示詞**、**角色名稱與設定**、**6 類戰鬥對話台詞**，並附上完整的 `5×4`（`800×1024` 單格、`4000×4096` 總解析度）直接匯入規格說明。
- **已產出並設為預設的 10 位角色立繪資產**：
  - 全部 10 位敵人（`isolde`、`kaguya`、`lilith`、`seraphina`、`akane`、`nyx`、`meiling`、`camille`、`freya`、`chloe`）皆已於 `public/assets/enemies/<id>/poses/<id>-cg-merged.png` 內建 `4000×4096`（單格 `800×1024`）透明背景 RGBA PNG 合併立繪，並於 `AssetStore.ts` 設為預設 `poseSheet`，部署至 GitHub Pages 後無需本機 IndexedDB 即可直接載入。

---

## 3. 專案目錄結構

```text
game-2dshaking/
├── index.html                  # 前台遊戲主頁面 (9:16 豎屏)
├── admin.html                  # 後台管理中心
├── package.json                # Vite + TypeScript 設定
├── public/
│   └── assets/
│       ├── enemies/            # 10 位美少女敵人資產 (皆含 4000x4096 5x4 透明 RGBA PNG 預設立繪)
│       └── vocab/              # TOEIC 5000 單字題庫 (toeic5000.json)
└── src/
    ├── main.ts                 # 前台遊戲主程式、鍵盤/觸控綁定、戰績與角色解鎖邏輯
    ├── style.css               # 前台 HUD 與彈窗樣式
    ├── admin.ts                # 後台編輯器、5x4 匯入去背、畫風提示詞管理
    ├── admin.css               # 後台管理介面樣式
    ├── core/
    │   ├── AudioManager.ts     # Web Audio 音效合成與靜音切換
    │   └── StateMachine.ts     # 戰鬥階段與判定型別定義
    ├── gameplay/
    │   ├── BuffManager.ts      # 魔力倍率與自動格擋增益
    │   ├── FeverManager.ts     # Fever Time 計時、連擊與傷害計算
    │   ├── QTEManager.ts       # 雙圓收縮 QTE 與鍵盤/點擊判定
    │   └── VocabManager.ts     # TOEIC 5000 抽題、5 次精熟與單字戰績統計
    ├── render/
    │   ├── JigglePhysics.ts    # 2D 阻尼彈簧晃動物理
    │   └── StageCanvas.ts      # Canvas 渲染、5x4 切格快取、網格變形與攻受擊縮放
    ├── storage/
    │   └── AssetStore.ts       # IndexedDB 持久化、敵人設定、5x4 Prompt 生成
    └── ui/
        └── HudController.ts    # 血條、10 格進度、題目框與 3 秒自動隱藏對白框
```
