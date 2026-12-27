# sg-income-tax 交接紀錄

## 專案定位與地區標記
- **產品名稱**：SG IRAS Income Tax Calc（中文：新加坡 IRAS 個人所得稅試算）
- **Slug / 目標倉**：`sg-income-tax` / `peterkuo/sg-income-tax`
- **地區分類**：**(A) 類硬法規／硬格式地區限定 App**，ISO 3166-1 alpha-2 地區代碼：**`SG`**（公開清單 `webApps` 投遞標記為 `data-region="SG"`）。
- **語系政策**：依 `webapp-kit/languages.md` 與 Phase 2 派工規格，Beta 期產品內文 UI 支援 **`en` 與 `zh-CN`**（`zh-SG` / `zh-Hans` 對應 `zh-CN`，其餘語系回退 `en`）；`tools/directory-names.json` 已填齊全部 18 語系簡短名稱並附新加坡地區標示。
- **目前版本**：`v001 · Beta`（`version.js` 為 `v001`，頁首純文字低調顯示 `v001 · Beta by TaiOne`）。
- **雙導流按鈕**：`id="moreApps"` 放於「？」彈窗底部（`#feedback` 旁），指向 `https://peterkuo.github.io/webApps/`；依 R053 個人試算工具屬性，`id="share"` 放於「？」彈窗頂端，守住主頁極簡。

## 預覽編號與離線單檔
- 已執行 `node tools/icons.mjs` 產生 `icons/app-{180,192,512}.png`，並執行 `node tools/prepare-preview.mjs` 確認 `v001` 與產出零 CDN 單檔 `offline.html`（保留 `#moreApps` 與 `#feedback` 白名單連結與完整 MIT License）。

## 本機預覽、測試與發布指令
```sh
node tools/icons.mjs
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node tools/preview.mjs
```
共用庫品質閘門：
```sh
node C:\projects\webApp\webapp-kit\tools\stability-lint.mjs sg-income-tax --strict
node C:\projects\webApp\webapp-kit\tools\stability-smoke.mjs sg-income-tax
```

## GitHub 儲存庫、Pages 與發布狀態（GH 單線解耦）
- **目前狀態**：已完成本機獨立 Git 初始化（`main` 分支）與 `v001 · Beta` 乾淨提交，並已登記 Local 測試清單（`catalog.mjs`）。
- **待辦交接**：**待 GH 發布員統一建倉、推送、啟用 Pages 與投遞 directory-queue**（目標公開網址：`https://peterkuo.github.io/sg-income-tax/`，標註 `data-region="SG"`、`Beta` 標籤）。

## 已測項目與結果
- `node tools/icons.mjs`：PASS（產出 `180/192/512` PNG 圖示）
- `node tools/prepare-preview.mjs`：PASS（`v001`，同步建置 `offline.html`）
- `node --test tools/verify.mjs`：20/20 PASS（涵蓋 IRAS 0%–24% 級距邊界、Earned Income / CPF $102k 上限 / YA 2025 vs 2026 年長費率 / Foreigner SRS $35.7k / $80,000 減免封頂單元測試、`en`+`zh-CN` 語系回退、18 語系 `directory-names.json`、離線白名單與 SW 一致性）
- `node C:\projects\webApp\webapp-kit\tools\stability-lint.mjs sg-income-tax --strict`：PASS（0 error(s), 0 warn(s)）
- `node C:\projects\webApp\webapp-kit\tools\stability-smoke.mjs sg-income-tax`：PASS（5/5 gates）
- 無頭 Edge DOM / Hit-Test 與互動實測（`1280x800` 與 `390x844`、`?lang=zh-CN`、`file://offline.html`）：41 個可見控件 0 水平溢位、0 遮擋、手機按鈕全數 ≥ 44×44px，計算與 Reset/Undo 皆正確。

## 免責與法規常數依據
- 主畫面結果區與「？」說明頁均明示「僅供本機試算參考，非正式法律／稅務／財務意見」。
- 法規依據（YA 2025–2026）：IRAS 居民累進稅率 0%–24%、Earned Income（$1,000 / $6,000 / $8,000）、CPF 年薪上限 $102,000（≤55歲 20%；YA 2026 18%/12.5%/7.5% vs YA 2025 17%/11.5%/7.5%）、SRS（公民/PR $15,300；外籍人士 $35,700）、CPF Cash Top-Up（本人 $8,000 + 家人 $8,000）、NSman（$1,500 / $3,000 / $5,000）、Parent（$9,000 / $5,500）、QCR（$4,000）+ WMCR 與 **$80,000 個人減免總額上限**。

## 已知限制與下一步
- 轉正（移除 `Beta` 標記）前須依 `languages.md` 補齊全 18 語系 UI 與通過 5 角色黑盒假人驗貨（Persona QA）。
- 本工具未涵蓋稅務回扣（如一次性 Personal Income Tax Rebate）或自僱人士 MediSave 細項；正式申報請以 IRAS myTax Portal 為準。

## GitHub 發布紀錄（GH 發布員）
- **發布時間**：2026-12-26T20:16:21.835Z
- **GitHub 儲存庫**：https://github.com/peterkuo/sg-income-tax（Public，分支 `main`）
- **Pages 來源**：`main` 根目錄（`/`）
- **正式網址**：https://peterkuo.github.io/sg-income-tax/
- **發布版號**：v001
- **公關佇列**：已透過 `publish-app.mjs sg-income-tax --sync --queue` 投遞至 `webApps` 待合批收錄。

- 2026-12-27 (v002): 依 R105/R154 補齊 `[hidden] { display: none !important; }` / `#toast:not(:popover-open):not(.show)` 防護，`stability-lint` 0 錯誤與 `stability-smoke` 8/8 通過。
