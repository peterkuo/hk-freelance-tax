# hk-freelance-tax 接手紀錄

## 專案定位與地區標記
- **產品名稱**：HK Profits Tax vs PA（香港自僱利得稅 vs 個人入息課稅）
- **Slug / Repo**：`hk-freelance-tax` / `peterkuo/hk-freelance-tax`（待建倉）
- **地區分類**：**(A) 類硬法規／硬格式地區限定 App**，ISO 3166-1 alpha-2 地區代碼：**`HK`**（Hong Kong），公開清單 `webApps` 標記 `data-region="HK"`。
- **語系政策**：Beta 期產品內文 UI 提供 `[zh-TW, en]`（`zh-HK`/`zh-MO`/`zh-Hant` 對應 `zh-TW`，其餘首選語系回退 `en`）；`tools/directory-names.json` 已填齊全 18 語系簡短名稱並標註香港地區。
- **目前版本**：`v001 · Beta`（`version.js` 為 `v001`，頁首純文字低調顯示 `v001 · Beta by TaiOne`）。

## 預覽編號與離線單檔
- 執行 `node tools/icons.mjs` 產生 180/192/512 PNG 圖示。
- 執行 `node tools/prepare-preview.mjs` 確認 `v001` 並產出零 CDN 單檔 `offline.html`。
- `offline.html` 僅保留「？」底部的 `#moreApps`（`https://peterkuo.github.io/webApps/`）與 `#feedback`（`https://peterkuo.github.io/webApps/feedback/...`）兩條白名單外部連結，含完整 MIT License。

## 本機預覽、測試與發布指令
```sh
node tools/icons.mjs
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node tools/preview.mjs
```
共用庫品質閘門：
```sh
node C:\projects\webApp\webapp-kit\tools\stability-lint.mjs hk-freelance-tax --strict
node C:\projects\webApp\webapp-kit\tools\stability-smoke.mjs hk-freelance-tax
```

## GitHub 儲存庫、Pages 與公開目錄狀態
- **目前狀態**：已完成功能實作、全數驗收與乾淨本機提交（`main` 分支，無遠端 Repo），**待 GH 發布員統一建倉、推送、啟用 Pages 與投遞 `directory-queue`**。
- **預期遠端與 Pages 規格**：`peterkuo/hk-freelance-tax`（Public、`main` 根目錄部署、`https://peterkuo.github.io/hk-freelance-tax/`、`data-region="HK"`、`Beta` 標籤）。
- **Local 測試清單**：已透過 `catalog.mjs --add hk-freelance-tax "HK Profits Tax vs PA"` 登記至 `webapp-kit/catalog.local`。

## 已測項目與結果
- `node tools/icons.mjs`：PASS（產出 `icons/app-180.png`、`192.png`、`512.png`）
- `node tools/prepare-preview.mjs`：PASS（`Preview v001`，同步建置 `offline.html`）
- `node --test tools/verify.mjs`：19/19 PASS（含 `calc.js` 香港 2025/26 兩級利得稅 vs PA 邊界與交叉點單測、`zh-TW`/`en` 語系回退、18 語 `directory-names.json`、`#moreApps` + `#feedback` 離線白名單、SW 一致性、孤兒控件掃描）
- `node C:\projects\webApp\webapp-kit\tools\stability-lint.mjs hk-freelance-tax --strict`：PASS（0 error(s), 0 warn(s)）
- `node C:\projects\webApp\webapp-kit\tools\stability-smoke.mjs hk-freelance-tax`（於 `concurrency-gate` 槽位保護下執行）：PASS（5/5 gates）
- 無頭 Edge 深度檢查（`1280x800` 與 `390x844` hit-test 零遮擋／零溢位、手機按鈕 ≥ 44×44px、`zh-TW` 切換、Reset + Undo、`?` 彈窗 `#moreApps`/`#feedback`、`file://offline.html` 互動）：PASS

## 免責與法規常數依據
- 主畫面結果區與「？」說明頁均明示「僅供本機試算參考，非正式法律／稅務／財務意見」。
- 法規依據（香港稅務局 2025/26 課稅年度）：
  - 非屬法團獨資業務利得稅兩級制：首 HK$2,000,000 7.5%，其後 15%（關聯企業劃一 15% 選項收於「？」設定）。
  - 個人入息課稅（PA）／薪俸稅累進稅階：首四個 HK$50,000 稅階分別為 2%、6%、10%、14%，餘額 17%；兩級制標準稅率上限：首 HK$5,000,000 15%、餘額 16%。
  - 2025/26 年度免稅額：基本 HK$132,000、已婚 HK$264,000、子女每名 HK$120,000。
  - 強制性公積金（自僱人士 SEP / 僱員）：年入息 ≥ HK$85,200 時按 5% 扣除，上限 HK$18,000。
  - 2025/26 年度一次性稅款寬減：100% 寬減、每宗評稅上限 HK$3,000（分開課稅時利得稅與薪俸稅各自享有上限；PA 合併為單一評稅上限）。

## 已知限制與下一步
- 本試算聚焦單人自僱業務利得稅與受僱薪金組合；物業稅、虧損結轉（Loss carried forward）或已婚合併個人入息課稅（配偶亦有入息）未納入進階表單以保持主頁極簡。
- 轉正（移除 `Beta` 標記）前須補齊全 18 語系 UI 翻譯與 5 角色黑盒假人驗貨（Persona QA）。

## GitHub 發布紀錄（GH 發布員）
- **發布時間**：2026-12-26T20:21:22.894Z
- **GitHub 儲存庫**：https://github.com/peterkuo/hk-freelance-tax（Public，分支 `main`）
- **Pages 來源**：`main` 根目錄（`/`）
- **正式網址**：https://peterkuo.github.io/hk-freelance-tax/
- **發布版號**：v001
- **公關佇列**：已透過 `publish-app.mjs hk-freelance-tax --sync --queue` 投遞至 `webApps` 待合批收錄。

- 2026-12-27 (v002): 依 R105/R154 補齊 `[hidden] { display: none !important; }` / `#toast:not(:popover-open):not(.show)` 防護，`stability-lint` 0 錯誤與 `stability-smoke` 8/8 通過。
