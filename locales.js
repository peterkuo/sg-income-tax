'use strict';

// (A)-class Singapore-specific app: UI supports English (en) + Simplified Chinese (zh-CN).
// Unsupported primary browser languages fall back to English per webapp-kit/languages.md.
const messages = {
  "en": {
    "name": "English",
    "appTitle": "SG IRAS Income Tax",
    "regionBadge": "SG Only",
    "language": "Language",
    "auto": "Automatic",
    "help": "Help & IRAS Rules",
    "close": "Close",
    "heroLabel": "Estimated Income Tax",
    "statusTaxFree": "0% Tax-Free",
    "statusBracket": "Marginal {rate}%",
    "statusCapHit": "$80k Cap Hit · {rate}%",
    "effectiveSummary": "Effective rate {eff}% · Marginal {marg}%",
    "chargeableLabel": "Chargeable income",
    "netLabel": "After CPF & tax",
    "yaLabel": "Assessment Year",
    "ya2026": "YA 2026 (2025 income)",
    "ya2025": "YA 2025 (2024 income)",
    "incomeLabel": "Annual Assessable Income (SGD)",
    "residencyLabel": "Residency & CPF status",
    "resScpr": "Citizen / PR (Auto CPF)",
    "resForeigner": "Foreigner (0% CPF, $35.7k SRS)",
    "ageLabel": "Age tier",
    "ageUnder55": "< 55",
    "age55to59": "55–59",
    "age60to65": "60–65",
    "ageOver65": "> 65",
    "reliefCapTitle": "Personal Relief Cap ($80,000 limit)",
    "reliefCapUsed": "S${used} / S$80,000",
    "reliefCapOverflow": "Capped at $80,000 (−S${over} excess ignored)",
    "reliefCapRoom": "S${room} relief room remaining",
    "autoReliefNote": "Auto: Earned Income S${earned} · Compulsory CPF S${cpf}",
    "srsLabel": "SRS Contribution (Cap S${cap})",
    "srsMax": "Max",
    "topUpLabel": "CPF Cash Top-Up (RSTU, up to $16k)",
    "topUpSelf": "$8k Self",
    "topUpBoth": "$16k Max",
    "topUpDisabledNote": "CPF Cash Top-Up & NSman apply to Citizens/PRs only.",
    "nsmanLabel": "NSman (Self) Relief",
    "nsNone": "None",
    "nsInactive": "Non-active $1.5k",
    "nsActive": "Active $3k",
    "nsKey": "Key Holder $5k",
    "parentLabel": "Parent Relief (max 2 dependants)",
    "parentStay": "Living together ($9k)",
    "parentApart": "Not living ($5.5k)",
    "childLabel": "Qualifying Child (QCR $4k/child)",
    "wmcrLabel": "Working Mother's Child Relief (WMCR)",
    "wmcrNone": "Off",
    "wmcrFlat": "2024+ ($8k/$10k/$12k)",
    "wmcrPct": "Pre-2024 (15%/20%/25%)",
    "otherReliefLabel": "Other Reliefs (Spouse / Course / Life Ins.)",
    "insightLabel": "Next $1,000 relief saves",
    "insightCapHit": "S$0 (already at $80k relief cap)",
    "insightTaxFree": "S$0 (already in 0% bracket)",
    "insightAmount": "S${saved} tax",
    "chartTitle": "IRAS Progressive Tax Brackets (0%–24%)",
    "colBracket": "Chargeable Band",
    "colRate": "Rate",
    "colTaxable": "Taxable",
    "colTax": "Tax",
    "copySummary": "Copy summary",
    "reset": "Reset",
    "copied": "Tax summary copied.",
    "copyFallback": "Copy failed. Please select and copy from screen.",
    "resetDone": "Inputs reset.",
    "undo": "Undo",
    "disclaimerShort": "Local estimate only (IRAS YA 2025–2026 rules, $80k personal relief cap). Not official tax, CPF, or legal advice.",
    "regionHeading": "Singapore (SG) IRAS Constants & Disclaimer",
    "regionNotice": "Built for Singapore tax residents (SG) on preceding-year basis. Uses IRAS progressive brackets (0% up to $20k, 2%–24% above $20k), CPF annual wage ceiling $102,000 (20% ≤55; YA 2026 [2025 income] 17%/11.5%/7.5% vs YA 2025 [2024 income] 16%/10.5%/7.5%; age >70 is 5%), Earned Income ($1k/$6k/$8k), SRS ($15,300 SC/PR, $35,700 Foreigner), CPF Cash Top-Up ($8k self + $8k family), NSman ($1.5k/$3k/$5k active key; non-active key is $3.5k), Parent ($9k/$5.5k, max 2 dependants), QCR ($4k) + WMCR ($50k/child cap), and the strict $80,000 Personal Income Tax Relief Cap. Excludes one-off YA 2025 rebate (60%, cap $200); YA 2026 has no general rebate. Local estimate only — confirm filing on myTax Portal.",
    "reviewNoticeText": "Rule review window passed ({due}). Calculator remains open for reference — please confirm latest IRAS/CPF rates on myTax Portal.",
    "parentClampedNotice": "Parent Relief is capped at 2 dependants by IRAS. Adjusted from {prev} to 2 (original v1 data kept intact).",
    "lawMetaTemplate": "Rule window: {year} ({from} to {to}) · Review due: {due} · {authority}",
    "share": "Share",
    "shareCopied": "Link copied.",
    "shareFailed": "Unable to share or copy the link.",
    "moreApps": "More apps by TaiOne ↗",
    "moreAppsAria": "More apps by TaiOne (opens in a new tab)",
    "pastTitle": "Version history",
    "pastCurrent": "Current version",
    "pastHint": "Open a fixed version in a new tab with separate settings, or download its HTML file. Your current app stays unchanged.",
    "openPast": "Open",
    "savePast": "Download",
    "pastAll": "Show all versions",
    "pastLoading": "Loading…",
    "pastEmpty": "No earlier versions available.",
    "pastUnavailable": "Connect to the internet and reopen version history to retry.",
    "installApple": "In Safari, tap Share → Add to Home Screen → Add.",
    "installAndroid": "In Chrome, open the ⋮ menu and choose Install or Add to Home screen. Follow the prompts.",
    "download": "Download offline HTML",
    "browserUpdates": "Your browser checks for updates when you open this page.",
    "updates": "To update this installed app, select “Check for updates and install”. The new version takes effect next time you open it.",
    "downloadHelp": "Save the current version as an offline HTML file. This does not update the installed app. Download again for a newer version.",
    "fixedVersion": "The HTML file never updates itself, even online. Download again for a newer version.",
    "author": "TaiOne sounds like Taiwan. If these little tools make your day a bit easier, I hope they’ll bring Taiwan a little closer to your heart.",
    "feedback": "Report issue / suggestion / wish",
    "checkUpdate": "Check for updates and install",
    "checking": "Checking…",
    "latest": "Already up to date.",
    "updated": "Update saved. It will apply next time you open the app.",
    "updateFailed": "Update failed. Try again when online.",
    "summaryTemplate": "SG IRAS Income Tax ({ya} · {residency})\nAssessable Income: S${income} | Total Relief (capped): S${relief}\nChargeable Income: S${chargeable}\nEst. Tax Payable: S${tax} (Eff. {eff}% · Marg. {marg}%)\nAfter CPF & Tax: S${net}"
  },
  "zh-CN": {
    "name": "简体中文",
    "appTitle": "新加坡 IRAS 个人所得税试算",
    "regionBadge": "仅限新加坡 SG",
    "language": "语言",
    "auto": "自动检测",
    "help": "说明与 IRAS 税制",
    "close": "关闭",
    "heroLabel": "预估应缴所得税",
    "statusTaxFree": "0% 免税区间",
    "statusBracket": "边际税率 {rate}%",
    "statusCapHit": "已达 $80k 减免上限 · {rate}%",
    "effectiveSummary": "实际税率 {eff}% · 边际税率 {marg}%",
    "chargeableLabel": "应课税收入",
    "netLabel": "扣 CPF 与税后实得",
    "yaLabel": "课税年度 (YA)",
    "ya2026": "YA 2026（2025 收入）",
    "ya2025": "YA 2025（2024 收入）",
    "incomeLabel": "年度总收入 Assessable Income (SGD)",
    "residencyLabel": "身份与 CPF 状态",
    "resScpr": "公民 / PR（自动计 CPF）",
    "resForeigner": "外籍人士（0% CPF，SRS $35.7k）",
    "ageLabel": "年龄段",
    "ageUnder55": "55 岁以下",
    "age55to59": "55–59 岁",
    "age60to65": "60–65 岁",
    "ageOver65": "65 岁以上",
    "reliefCapTitle": "个人税务减免上限（$80,000 封顶）",
    "reliefCapUsed": "S${used} / S$80,000",
    "reliefCapOverflow": "已按 $80,000 封顶（超出 S${over} 不计入）",
    "reliefCapRoom": "尚余 S${room} 减免额度",
    "autoReliefNote": "自动计入：劳动收入减免 S${earned} · 法定 CPF S${cpf}",
    "srsLabel": "SRS 退休辅助账户（上限 S${cap}）",
    "srsMax": "封顶",
    "topUpLabel": "CPF 现金填补 RSTU（最高 $16k）",
    "topUpSelf": "本人 $8k",
    "topUpBoth": "封顶 $16k",
    "topUpDisabledNote": "CPF 现金填补与战备军人减免仅适用于新加坡公民／PR。",
    "nsmanLabel": "战备军人减免 (NSman Self)",
    "nsNone": "无",
    "nsInactive": "未受训 $1.5k",
    "nsActive": "已受训 $3k",
    "nsKey": "关键职务 $5k",
    "parentLabel": "父母减免 Parent Relief（最多 2 位）",
    "parentStay": "同住（$9k/人）",
    "parentApart": "不同住（$5.5k/人）",
    "childLabel": "合格子女减免 QCR（$4k/人）",
    "wmcrLabel": "在职母亲子女减免 (WMCR)",
    "wmcrNone": "关闭",
    "wmcrFlat": "2024起定额（$8k/$10k/$12k）",
    "wmcrPct": "2024前比例（15%/20%/25%）",
    "otherReliefLabel": "其他减免（配偶 / 课程 / 人寿保险等）",
    "insightLabel": "每多凑 S$1,000 减免可省税",
    "insightCapHit": "S$0（已触发 $80,000 减免封顶）",
    "insightTaxFree": "S$0（已处于 0% 免税区间）",
    "insightAmount": "省 S${saved}",
    "chartTitle": "IRAS 累进税率阶梯明细（0%–24%）",
    "colBracket": "应课税区间",
    "colRate": "税率",
    "colTaxable": "级距应税额",
    "colTax": "税额",
    "copySummary": "复制试算结果",
    "reset": "重置",
    "copied": "试算结果已复制。",
    "copyFallback": "复制失败，请手动选中屏幕文字复制。",
    "resetDone": "已重置全部输入。",
    "undo": "撤销",
    "disclaimerShort": "仅供本机试算参考（新加坡 IRAS YA 2025–2026 标准，$80k 减免上限），非正式税务、CPF 或法律意见。",
    "regionHeading": "适用地区（SG）与官方税制说明",
    "regionNotice": "专为新加坡税务居民设计（SG，按前一年所得制）。采用 IRAS 累进税率（首 $20,000 为 0%，其后 2%–24%）、CPF 年薪上限 $102,000（≤55岁 20%；YA 2026 [2025收入] 年长阶梯 17%/11.5%/7.5%，YA 2025 [2024收入] 为 16%/10.5%/7.5%；>70岁为 5%）、Earned Income（$1k/$6k/$8k）、SRS（公民/PR $15,300，外籍人士 $35,700）、CPF 现金填补（本人 $8k + 家人 $8k）、NSman（$1.5k/$3k/$5k 现役关键职务；非现役关键职务为 $3.5k）、父母（$9k/$5.5k，最多 2 位受养人）、QCR（$4k）+ WMCR（每孩上限 $50k）与 $80,000 个人减免总额封顶。不含 YA 2025 一次性回扣（60% 封顶 $200）；YA 2026 无通用个人回扣。仅供本机试算参考，正式申报请以 IRAS myTax Portal 为准。",
    "reviewNoticeText": "税制复核期限已过（{due}）。本工具仍开放试算参考，请至 IRAS/CPF 官网核对最新费率。",
    "parentClampedNotice": "依 IRAS 规定，父母减免上限为 2 位受养人。已将原记录（{prev} 位）调整为 2 位（原 v1 数据保留未删）。",
    "lawMetaTemplate": "适用规则：{year}（{from} 至 {to}）· 复核期限：{due} · {authority}",
    "share": "分享",
    "shareCopied": "已复制链接。",
    "shareFailed": "无法分享或复制链接。",
    "moreApps": "查看 TaiOne 的其他应用 ↗",
    "moreAppsAria": "查看 TaiOne 的其他应用（在新标签页打开）",
    "pastTitle": "历史版本",
    "pastCurrent": "当前版本",
    "pastHint": "旧版会在新标签页中打开，版本固定，设置单独保存，不影响当前版本。也可下载单个 HTML 文件。",
    "openPast": "打开",
    "savePast": "下载",
    "pastAll": "显示全部版本",
    "pastLoading": "正在加载…",
    "pastEmpty": "暂无可用的旧版。",
    "pastUnavailable": "加载失败。请联网后重新展开历史版本。",
    "installApple": "在 Safari 中点“分享”→“添加到主屏幕”→“添加”。",
    "installAndroid": "在 Chrome 中点按“⋮”，选择“安装”或“添加到主屏幕”，再按提示操作。",
    "download": "下载离线版 HTML",
    "browserUpdates": "浏览器每次打开时自动检查并更新。",
    "updates": "主屏幕版仅在你点击“检查更新并安装”时更新，下次打开时生效。",
    "downloadHelp": "将当前版本另存为离线 HTML。下载不会更新已安装的应用。更新后请重新下载。",
    "fixedVersion": "离线 HTML 即使联网也不会自动更新。想用新版时，请重新下载。",
    "author": "TaiOne，谐音“台湾”。希望你喜欢这些小工具，也因此多喜欢台湾一点。",
    "feedback": "反馈问题／建议／许愿",
    "checkUpdate": "检查更新并安装",
    "checking": "检查中…",
    "latest": "已是最新版。",
    "updated": "新版已下载，下次打开时生效。",
    "updateFailed": "更新失败，请检查网络后重试。",
    "summaryTemplate": "新加坡 IRAS 个人所得税试算（{ya} · {residency}）\n年总收入：S${income} | 计入减免（封顶）：S${relief}\n应课税收入：S${chargeable}\n预估应缴税额：S${tax}（实际 {eff}% · 边际 {marg}%）\n扣 CPF 与税后实得：S${net}"
  }
};

function matchLanguage(tag) {
  if (!tag) return;
  const cleaned = String(tag).toLowerCase().replaceAll('_', '-');
  const [base, second, third] = cleaned.split('-');
  if (base === 'zh') {
    if (second === 'hans' || second === 'cn' || second === 'sg' || third === 'cn' || third === 'sg') {
      return 'zh-CN';
    }
    return undefined;
  }
  if (Object.hasOwn(messages, base)) return base;
}

function detectLanguage(preferences, language) {
  const primary = preferences?.[0] || language;
  return matchLanguage(primary) || 'en';
}


/* taione-share-result-i18n */
;(function(){
  var _sr = {"en":{"shareResult":"Share Result","shareCopied":"Result & link copied"},"zh-TW":{"shareResult":"分享結果","shareCopied":"已複製試算結果與連結"},"zh-HK":{"shareResult":"分享結果","shareCopied":"已複製試算結果與連結"},"zh-CN":{"shareResult":"分享结果","shareCopied":"已复制试算结果与链接"},"ja":{"shareResult":"結果を共有","shareCopied":"試算結果とリンクをコピーしました"},"ko":{"shareResult":"결과 공유","shareCopied":"계산 결과와 링크를 복사했습니다"},"de":{"shareResult":"Ergebnis teilen","shareCopied":"Ergebnis & Link kopiert"},"fr":{"shareResult":"Partager le résultat","shareCopied":"Résultat et lien copiés"},"es":{"shareResult":"Compartir resultado","shareCopied":"Resultado y enlace copiados"},"pt":{"shareResult":"Compartilhar resultado","shareCopied":"Resultado e link copiados"},"it":{"shareResult":"Condividi risultato","shareCopied":"Risultato e link copiati"},"nl":{"shareResult":"Resultaat delen","shareCopied":"Resultaat en link gekopieerd"},"sv":{"shareResult":"Dela resultat","shareCopied":"Resultat och länk kopierade"},"da":{"shareResult":"Del resultat","shareCopied":"Resultat og link kopieret"},"nb":{"shareResult":"Del resultat","shareCopied":"Resultat og lenke kopiert"},"no":{"shareResult":"Del resultat","shareCopied":"Resultat og lenke kopiert"},"pl":{"shareResult":"Udostępnij wynik","shareCopied":"Skopiowano wynik i link"},"ar":{"shareResult":"مشاركة النتيجة","shareCopied":"تم نسخ النتيجة والرابط"},"hi":{"shareResult":"परिणाम साझा करें","shareCopied":"परिणाम और लिंक कॉपी किए गए"},"id":{"shareResult":"Bagikan Hasil","shareCopied":"Hasil & tautan disalin"},"ms":{"shareResult":"Kongsi Hasil","shareCopied":"Hasil & pautan disalin"},"th":{"shareResult":"แชร์ผลลัพธ์","shareCopied":"คัดลอกผลลัพธ์และลิงก์แล้ว"},"vi":{"shareResult":"Chia sẻ kết quả","shareCopied":"Đã sao chép kết quả và liên kết"},"fil":{"shareResult":"Ibahagi ang Resulta","shareCopied":"Nakopya ang resulta at link"},"ru":{"shareResult":"Поделиться","shareCopied":"Результат и ссылка скопированы"},"tr":{"shareResult":"Sonucu Paylaş","shareCopied":"Sonuç ve bağlantı kopyalandı"},"bn":{"shareResult":"ফলাফল শেয়ার করুন","shareCopied":"ফলাফল ও লিঙ্ক কপি হয়েছে"}};
  if (typeof messages === 'object' && messages) {
    for (var _k in messages) {
      if (!Object.prototype.hasOwnProperty.call(messages, _k)) continue;
      var _t = _sr[_k] || _sr[_k.split('-')[0]] || _sr.en;
      var _o = messages[_k];
      if (!_o || typeof _o !== 'object') continue;
      var _add = {};
      if (!_o.shareResult) _add.shareResult = _t.shareResult;
      if (!_o.shareCopied) _add.shareCopied = _t.shareCopied;
      if (Object.keys(_add).length) {
        if (Object.isExtensible(_o)) Object.assign(_o, _add);
        else if (Object.isExtensible(messages)) messages[_k] = Object.freeze(Object.assign({}, _o, _add));
      }
    }
  }
})();
if (typeof module !== 'undefined') module.exports = { messages, matchLanguage, detectLanguage };
