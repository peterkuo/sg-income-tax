# sg-income-tax 專案知識庫

## 🎯 願景、憲法與真人原話
- **產品定位**：新加坡稅務居民個人所得稅試算工具（`SG` 地區限定，(A) 類硬法規 App），首版採 `v001 · Beta` 發布。
- **核心痛點**：整合 IRAS 0%–24% 累進稅率、Earned Income、強制 CPF、SRS、CPF Cash Top-Up (RSTU)、NSman、父母與子女減免（QCR/WMCR），並即時追蹤 **$80,000 個人減免封頂**與「每多 $1,000 減免可省多少稅」。
- **品味與隱私底線**：純前端零上傳、零外部 CDN、數字等寬不抖動、純線條 SVG 圖示、`id="moreApps"` 與 `id="share"` 收進「？」說明彈窗守住主頁極簡。

## 💡 給人看的技術真相與決策依據
- **CPF 年薪上限與年齡費率（前一年所得制）**：公民／PR 的強制雇員 CPF 扣除額依年薪上限 `S$102,000` 計算（2024–2026 皆不變）。依 `cpf.gov.sg`：`55–59` 與 `60–65` 兩組年長階梯在 **YA 2026（2025 收入）為 `17% / 11.5%`**，**YA 2025（2024 收入）為 `16% / 10.5%`**（`18% / 12.5%` 屬 2026 年收入 / YA 2027）；`>65` 按鈕採 `65–70` 歲之 `7.5%`（`>70` 歲為 `5%`，已於說明頁揭露）。
- **Parent Relief 官方上限**：每位納稅人最多 2 位受扶養人（`0..2`）；若舊 `v1` 紀錄曾存 `3` 或 `4`，保留 `sg-income-tax.state.v1` 原鍵不刪，遷移為 `v2` 時調整為 `2` 並提示用戶。
- **外籍人士（Foreigner）規則聯動**：切換為 Foreigner 時，SRS 上限自動放寬為 `S$35,700`（公民/PR 為 `S$15,300`），同時法定 CPF、CPF Cash Top-Up 與 NSman 減免自动歸零並禁用對應控件。
- **語系政策（Beta 期）**：依派工規範提供 `[en, zh-CN]`，其中 `zh-SG` / `zh-Hans` 自動對應 `zh-CN`，其餘語系回退 `en`；`tools/directory-names.json` 備齊全 18 語系簡短名稱。

## ⭐ 核心決策與踩坑解法
- `site.js` 的 `canApplyUpdate()` 依本專案即時持久化特性改為回傳 `true`（不可沿用範本的 `count === 0`）。
- `sw.js` 預快取清單必須列入 `./calc-kit.js`、`./calc-descriptor.js` 與 `./calc.js`，否則 `stability-lint --strict` 與 `verify.mjs` 會報資源未預快取錯誤。
- `calc.js` 內避免命名變數為 `src` 或 `href`（如 `const src = ...`），否則會觸發 `offline.html` 與 `history.mjs` `fixedHTML()` 的 `/(?:href|src)\s*=/i` 防護誤報。
- `checkLawReviewDue(LAW_META, now)` 回傳 `{ due, localDate }`（非 `reviewRequired`），須與 `LAW_META.reviewDue` 連動渲染 `#reviewNotice` 黃條並維持開放試算。
- A 軌換代後採 `sg-income-tax.state.v2` 為主並保留無損 `v1` 雙向鏡像；單一引擎統一委派 `CalculatorKit.createCalculatorEngine(CalculatorDescriptor)`，`tier.progressive` 採 `moneyDigits: 2` 與 `rateDenominator: 1000` 精確 `HALF_UP`。

## 📥 近期收件區
- （無）
