# Music Lab — 個人音樂製作知識庫

Music Lab 是私人音樂知識庫，用來把聽過、拆過、練過的東西整理成做歌時真的拿得出來的機制。方向是 KPOP 的流行骨架裡融合 JPOP 情緒：表面抓耳，細節裡保留溫柔、畫面與故事。

## 資料分工

- **主題教材**（`content/articles.json`）：完整歌曲分析、教學脈絡與來源。
- **曲風關係地圖**（`content/genres.json`）：41 個節點、融合關係、星系座標與演化網絡的結構化來源。聲響曲風、地域／產業系統、媒體／文化系統須分開標示；Anison、Vocaloid 不是單一聲響曲風。
- **音樂理論地圖**（`content/theory-map.json`）：七大概念分類與五度圈資料；它是概念入口，不代表每個概念已有完整教材，舊 R1–R10／Day 進度不搬入。
- **知識卡**（`content/knowledge.json`）：從教材抽出的一個可重用機制，包含情緒功能、DAW 應用、20 分鐘練習、查證狀態與是否已用進自己的作品。
- **互動實驗室與分類頁**（`index.html`、`assets/content.js`、`assets/daw-guide.js`）：調式、和弦進行、Serum → Vital、曲風、混音與 Studio One 查詢工具；分類頁只做入口，不重複維護完整結論。
- **本機筆記／本機日誌**：舊功能，只存在目前瀏覽器 `localStorage`，不會同步到 GitHub。正式練習紀錄改由 Muse「音樂製作練習」空間保存；每日聽歌紀錄放在 Notion。舊資料需要保留時，先在網站匯出 JSON 備份。

## 目前內容

- 12 個主音 × 7 種調式互動實驗室
- 和弦進行實驗室，包含王道進行、丸サ進行、IV–V–vi–I 夜晚循環等進行
- Serum 1 → Vital 參數與介面對照、K-pop 音色配方
- 曲風關係地圖：41 個節點、百科融合、星系圖與演化網絡
- 音樂理論地圖：七大分類與互動五度圈
- Funk、Acid Jazz、UK Garage、Neoperreo 與 Dembow
- 編曲、歌曲分析、混音與音色知識卡
- Studio One Pro 7 歌曲、素材、Musicloop、Track Preset 與版本管理教學
- 首頁「我現在卡住了」問題索引，可從創作問題找可用機制

## 新增內容原則

1. 教材保存完整分析與來源；知識卡只保存一個能帶回作品的機制。
2. 聽感推論與已查證事實分開寫，未確認的樂器、效果鏈或和弦不要寫成定論。
3. 每張知識卡都要有情緒／功能、DAW 應用與 20 分鐘練習。
4. 用進自己的片段後，更新 `usedInOwnWork`、`useCount` 與 `lastUsedAt`。
5. 每週最多新增或大幅修訂一張知識卡，避免整理知識取代做音樂。
6. 新學到且確認值得長期保存的曲風：先更新 `content/genres.json`（節點、融合關係、星系座標、演化節點／關係），再同步 Notion「曲風關係地圖」三個互動圖；不要只在其中一邊新增。系統節點必須標明類型，不能假裝成單一聲響曲風。
7. 修改 JSON 後執行：

```bash
node scripts/validate-content.mjs
```

驗證會檢查必要欄位、重複 ID、知識卡來源教材、曲風關係與演化節點、理論分類、五度圈數量，以及使用狀態欄位格式。

## 本機預覽

網站會用 `fetch` 讀取 JSON，請用本機 HTTP 伺服器開啟，不要直接用 `file://`：

```bash
python3 -m http.server 8000
```

然後開啟 `http://localhost:8000`。

## 隱私與部署

這個 repository 目前是私人知識庫。部署到 GitHub Pages 前，先確認教材、知識卡與個人分析是否適合公開；不要因為 README 的部署步驟而直接改成 Public。瀏覽器 `localStorage` 裡的舊筆記與日誌不會跟著 GitHub 部署，也不會自動備份。
