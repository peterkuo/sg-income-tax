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

## v003 本機候選

phase6 SG-INCOME-TAX-P1-001 incomeInput 與 incomeRange 以合法欄位值對齊，維持原步距 1000，原例 1500000 往左一步及反向、上下界與恢復。 未改公式。

## 本機交接（phase9 T4）

phase9 T4 v003 本機靜態增量。0 錯誤、9 警告 → 0 錯誤、2 警告。LAW_META、複核期限缺完整適用起訖、原始複核日及官方依據，兩項已於本次 A 軌換代補齊。

## v003 A 軌 `calculator-kit` 同位取代紀錄（2027-01-01）

- **架構換代**：單一引擎轉接（`calc-kit.js` + `calc-descriptor.js` + 精簡 `calc.js`），完整保留既有賣點與 `phase6`/`phase9` 修復（`syncAmountRange`、`#language` 收進「？」、`data-region="SG"`、`#share` 與 `#moreApps` 雙導流位置、R105/R154/R098）。
- **Parity Matrix**：19 項既有功能逐項承接，0 功能閹割；新增 `LAW_META` + `#reviewNotice` 黃條（`reviewDue: 2027-01-15`，維持開放試算）、`v1 -> v2` 無損遷移與雙向回退鏡像。
- **法規修正（獨立查證 `cpf.gov.sg` / `iras.gov.sg`，記 `corrected`）**：
  1. **年長者法定 CPF 員工提撥率差一年修正**（SG 採前一年所得制）：`YA 2026 (2025 income)` 由誤植 `18%/12.5%` 修正為 **`17%/11.5%`**；`YA 2025 (2024 income)` 由誤植 `17%/11.5%` 修正為 **`16%/10.5%`**（`18%/12.5%` 屬 2026 年收入 / YA 2027）。
  2. **Parent Relief 受扶養人上限修正**：依 IRAS 官方規定由 `4` 修正為 **`2`**；既有 `localStorage` 若存有 `3` 或 `4`，保留 `sg-income-tax.state.v1` 原鍵不刪，遷移為 `v2.values.parentCount="2"` 並彈出提示。
  3. **說明頁誠實揭露**：補註 `>70` 歲 CPF 為 `5%`、Key Holder 非現役為 `$3,500`、無 YA 2026 通用個人稅務回扣、未涵蓋 YA 2025 一次性回扣（60% 封頂 `$200`）。
- **跨專案待提案提醒**：`sg-income-tax` 尚未 `enroll` 於 `audit.mjs`，故無法直接 `submit` 提案；建議主控後續擴大 R0 抽查範圍至次級扣除項（如 SG CPF 年長提撥率與「前一年所得制」對齊、Parent Relief 2 位上限）。
- **驗收結果**：
  - `tools/differential-check.mjs`：**1,260 組**三方對拍，`oracleVerifiedCount: 1,260/1,260`、`dualEngineMatchedCount: 949`、`legacyBugsFixedCount: 311`（全數為 YA 2025/2026 年長 CPF 費率修正：1,200 隨機 307 筆 + 4 筆獨立 Oracle）、`regressions: 0`、`bothWrong: 0`、`unresolved: 0`、5,040 項不變量 0 失敗、4 項 SG 突變 100% 攔截、雙向遷移回退 `ok`、損毀 `v2` 原樣保留。
  - `node --test tools/verify.mjs`：**21/21 PASS**
  - `verify-calc-app.mjs sg-income-tax --require-law-spec --smoke`：**ok: true**（14 Oracle、8 R230 probes、`stability-lint --strict` **0 error / 0 warn**、`stability-smoke` **8/8 gates**）
  - 雙端 Chrome 真實截圖與評審 2.1 自評：桌機 `1280×800` **93/100**、手機 `390×844` **93/100**（`<header>` 雙端皆 `44px`、`tinyCount: 0`、0 溢位、0 P0/P1、`.two-col` stepper 齊平）；`offline.html` 與列印預覽一致。
  - 瀏覽器行為實測：`incomeInput=1500000` 滑桿左移 `1499000` / 右回 `1500000`；`55to59 @ 100k` 切換 `YA 2026=S$3,140` / `YA 2025=S$3,210`；`parentCount=4` 無損遷移提示正常且保留 `v1=4`。
- **已知差異備註**：`docs/LAW-SPEC.md` 原始 `R0-VERIFIED` 紀錄保留未篡改（僅涵蓋 0%–24% 累進稅率與 $80k 封頂，不含次級 CPF 費率）；轉正式版（移除 `Beta`）前仍須補齊 18 語系 UI 與 `PERSONA-QA`。
