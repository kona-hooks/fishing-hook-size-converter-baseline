import { HOOK_BASELINE } from "./data.js";

const { constants, jpPatterns, westernTiers, peLineTable, hookTiers, regulations2026, sourceUrls } = HOOK_BASELINE;
const LB_TO_KG = constants.LB_TO_KG;
const KG_TO_LB = 1 / LB_TO_KG;
const GOU_1_MM = constants.GOU_1_MM;
const MM_TO_INCH = constants.MM_TO_INCH;

let lang = "en";
let hookMode = "jp";
let lineType = "pe";
let lineMode = "gou";
let calibEdgeMm = typeof window !== "undefined" && window.innerWidth < 500 ? 53.98 : 85.6;
let lastHookSummary = "";
let lastPeSummary = "";

const I18N = {
  en: {
    hdrTitle: "Fishing Hook Size Baseline & 1:1 Caliper",
    hdrSub: "Open Engineering Toolkit · JiangXi KONA Industrial Co., Ltd. (MIT / CC BY 4.0)",
    siteLink: "konacn.com Catalog",
    guideLink: "Size Guide",
    tabHook: "1. Hook Size Converter",
    tabCaliper: "2. 1:1 True-Size Matcher",
    tabPe: "3. PE Line & Hook Wire",
    tabReg: "4. 2026 Compliance",
    t1Input: "Lookup Mode & Parameters",
    hmJp: "Japanese Size",
    hmGape: "By Gape (mm)",
    hmWest: "Western Band",
    lblJpPat: "Hook Pattern",
    lblJpSize: "Japanese Size (#)",
    lblGapeMm: "Measured Hook Gape Width (3.5 – 35.0 mm)",
    lblGapePref: "Primary Pattern Focus",
    lblWestTier: "Western Size Tier",
    t1Note: "Note: Japanese sizes scale upward as hooks grow (JP #1 < #14), opposite to Western standard numbers (#16 < #1). Baseline reference only; lock 5-point mm drawings for OEM orders.",
    t1Res: "Conversion Result",
    copy: "Copy Summary",
    copied: "Copied!",
    t2CalTitle: "Step A · Screen Scale Calibration (ISO/IEC 7810 ID-1)",
    t2CalDesc: "Hold a standard bank/credit card (width 85.60 mm / height 53.98 mm) against the blue bar below and adjust the scale slider until the edges align cleanly.",
    ceWidth: "Card Width (85.60 mm)",
    ceHeight: "Card Height (53.98 mm)",
    t2GapeTitle: "Step B · Slide to Match Your Hook Gape",
    t2StageTitle: "1:1 Screen Caliper & Bend Profile",
    t2StageHint: "Place your physical sample hook flat over the highlighted caliper zone to compare gape clearance and approximate wire thickness.",
    t2Warn: "Warning: Screen CSS pixel density varies across displays/OS scaling; always confirm final OEM tooling with digital calipers on physical samples.",
    t3Input: "Line Input & Material",
    ltPe: "PE Braid",
    ltMono: "Mono / Fluorocarbon",
    lmGou: "JAFTMA Gou",
    lmLb: "Test (lb)",
    lmKg: "Test (kg)",
    lmMm: "Dia (mm)",
    lblPeGou: "Japanese Line Size (Gou #)",
    t3Note: "JAFTMA nominal formula: d ≈ 0.165 × √Gou (mm), exact 1 lb = 0.45359237 kg. Strike drag reference = 25%–30% of line test.",
    t3Res: "Line Conversion & Hook Pairing",
    lblRegRegion: "Region / Body",
    lblRegCat: "Rule Category",
    ftrCopy: "Open-source MIT Software + CC BY 4.0 Datasets · Published by JiangXi KONA Industrial Co., Ltd.",
    ftrGlossary: "Glossary",
    ftrOem: "OEM / ODM",
    ftrGuides: "Engineering Guides",
  },
  zh: {
    hdrTitle: "鱼钩日美尺码换算基线与 1:1 屏幕比对工具",
    hdrSub: "开源工程工具箱 · 江西科纳实业有限公司（MIT / CC BY 4.0）",
    siteLink: "KONA 2026 目录",
    guideLink: "日美尺码指南",
    tabHook: "1. 钩号双向换算",
    tabCaliper: "2. 1:1 屏幕实寸比对",
    tabPe: "3. PE 线与配钩推荐",
    tabReg: "4. 2026 全球法规速查",
    t1Input: "查询模式与参数选择",
    hmJp: "日标钩号查美标",
    hmGape: "按实测门宽反查 (mm)",
    hmWest: "美/欧标区间反查",
    lblJpPat: "鱼钩结构类型",
    lblJpSize: "日标号数 (#)",
    lblGapeMm: "输入实测钩门宽 (3.5 – 35.0 mm)",
    lblGapePref: "优先匹配型别",
    lblWestTier: "美/欧标尺码区间",
    t1Note: "说明：日标数字越大钩越大（#1 < #14），与美标相反（#16 < #1）。本工具为行业近似基线，OEM 大货须以五维毫米图纸与实物样钩为准。",
    t1Res: "换算与匹配结果",
    copy: "复制结果",
    copied: "已复制",
    t2CalTitle: "第一步 · 屏幕比例校准（ISO 7810 标准银行卡）",
    t2CalDesc: "将标准银行卡/身份证（宽 85.60 mm / 窄边高 53.98 mm）贴在下方蓝条上，微调滑块使卡边完全对齐。",
    ceWidth: "卡宽横放 (85.60 mm)",
    ceHeight: "卡高竖放 (53.98 mm)",
    t2GapeTitle: "第二步 · 拖动滑块比对真实鱼钩门宽",
    t2StageTitle: "1:1 屏幕卡尺与弯型轮廓",
    t2StageHint: "将待测样钩平放在下方卡尺蓝框内，即可直观比对门宽并实时匹配最接近的伊势尼/千又/丸世/美标区间。",
    t2Warn: "提示：不同显示器缩放比例存在像素误差，最终开模/采购请务必用游标卡尺复核实物。",
    t3Input: "鱼线输入参数与线种",
    ltPe: "PE 编织线",
    ltMono: "尼龙 / 碳素单丝",
    lmGou: "日标号数 (Gou)",
    lmLb: "拉力 (lb)",
    lmKg: "拉力 (kg)",
    lmMm: "线径 (mm)",
    lblPeGou: "选择日标线号 (Gou #)",
    t3Note: "JAFTMA 基准公式：线径 d ≈ 0.165 × √Gou（mm），1 lb = 0.45359237 kg；推荐垂钓泄力值为线体拉力的 25%–30%。",
    t3Res: "线径换算与配钩建议",
    lblRegRegion: "适用国家 / 赛事组织",
    lblRegCat: "法规类别",
    ftrCopy: "开源 MIT 代码 + CC BY 4.0 数据集 · 江西科纳实业有限公司发布",
    ftrGlossary: "专业术语库",
    ftrOem: "OEM / ODM 定制",
    ftrGuides: "工程白皮书库",
  },
};

const $ = (id) => document.getElementById(id);
const roundNum = (v, d = 2) => Math.round((v + Number.EPSILON) * (10 ** d)) / (10 ** d);

function populateSelectors() {
  const patSel = $("sel-jp-pattern");
  patSel.innerHTML = "";
  for (const pat of Object.values(jpPatterns)) {
    const opt = document.createElement("option");
    opt.value = pat.id;
    opt.textContent = lang === "zh" ? pat.nameZh : pat.nameEn;
    patSel.appendChild(opt);
  }
  populateJpSizes();

  const westSel = $("sel-western-tier");
  westSel.innerHTML = "";
  for (const t of westernTiers) {
    const opt = document.createElement("option");
    opt.value = t.id;
    opt.textContent = lang === "zh" ? t.labelZh : t.labelEn;
    westSel.appendChild(opt);
  }
  westSel.value = "6-2";

  const gouSel = $("sel-pe-gou");
  gouSel.innerHTML = "";
  for (const row of peLineTable) {
    const opt = document.createElement("option");
    opt.value = String(row.gou);
    opt.textContent = `#${row.gou} (${row.mm.toFixed(3)} mm · ${row.peLbMin}-${row.peLbMax} lb)`;
    gouSel.appendChild(opt);
  }
  gouSel.value = "2";
}

function populateJpSizes() {
  const patId = $("sel-jp-pattern").value || "iseama";
  const pat = jpPatterns[patId];
  const sizeSel = $("sel-jp-size");
  const prev = sizeSel.value;
  sizeSel.innerHTML = "";
  for (const s of pat.sizes) {
    const opt = document.createElement("option");
    opt.value = s.key;
    opt.textContent = s.gapeMm ? `${s.label} (~${s.gapeMm} mm)` : `${s.label} (${s.westernApprox})`;
    sizeSel.appendChild(opt);
  }
  if (pat.sizes.some((s) => s.key === prev)) sizeSel.value = prev;
  else if (pat.sizes.some((s) => s.key === "8")) sizeSel.value = "8";
}

function closestByGape(patternId, gapeMm) {
  const pat = jpPatterns[patternId];
  let best = pat.sizes[0];
  let bestDiff = Infinity;
  for (const s of pat.sizes) {
    if (typeof s.gapeMm !== "number") continue;
    const d = Math.abs(s.gapeMm - gapeMm);
    if (d < bestDiff) { best = s; bestDiff = d; }
  }
  return { pat, entry: best, diff: roundNum(bestDiff, 2) };
}

function renderHookConverter() {
  const box = $("hook-result-body");
  if (hookMode === "jp") {
    const pat = jpPatterns[$("sel-jp-pattern").value || "iseama"];
    const entry = pat.sizes.find((s) => s.key === $("sel-jp-size").value) || pat.sizes[0];
    const gapeStr = entry.gapeMm ? `~${entry.gapeMm.toFixed(1)} mm` : (lang === "zh" ? "串钩体系" : "Sabiki Scale");
    const wireStr = entry.wireMm ? `~${entry.wireMm.toFixed(2)} mm` : "—";
    let html = `<div class="k-kv-grid">
      <div class="k-kv"><span class="k-kv-lbl">${lang === "zh" ? "日标型号" : "Japanese Size"}</span><span class="k-kv-val">${entry.label}</span></div>
      <div class="k-kv"><span class="k-kv-lbl">${lang === "zh" ? "近似欧美标" : "Approx. Western"}</span><span class="k-kv-val">${entry.westernApprox}</span></div>
      <div class="k-kv"><span class="k-kv-lbl">${lang === "zh" ? "约门宽 (Gape)" : "Approx. Gape"}</span><span class="k-kv-val">${gapeStr}</span></div>
      <div class="k-kv"><span class="k-kv-lbl">${lang === "zh" ? "约线径 (Wire)" : "Approx. Wire"}</span><span class="k-kv-val">${wireStr}</span></div>
    </div>
    <p class="k-note">${lang === "zh" ? pat.roleZh : pat.roleEn}</p>`;

    if (pat.id !== "sabiki") {
      html += `<table class="k-table"><thead><tr><th>${lang === "zh" ? "号数" : "Size"}</th><th>${lang === "zh" ? "门宽" : "Gape"}</th><th>${lang === "zh" ? "线径" : "Wire"}</th><th>${lang === "zh" ? "美标" : "Western"}</th></tr></thead><tbody>`;
      for (const s of pat.sizes) {
        html += `<tr class="${s.key === entry.key ? "is-cur" : ""}"><td>${s.label}</td><td>${s.gapeMm} mm</td><td>${s.wireMm} mm</td><td>${s.westernApprox}</td></tr>`;
      }
      html += `</tbody></table>`;
    }
    html += `<div class="k-links-row">
      <a class="k-link-chip" href="${pat.flagshipUrl}" target="_blank" rel="noopener noreferrer">${pat.konaModel}</a>
      <a class="k-link-chip is-ghost" href="${pat.seriesUrl}" target="_blank" rel="noopener noreferrer">${lang === "zh" ? "查看全系列 3D" : "Series 3D Hub"}</a>
    </div>`;
    box.innerHTML = html;
    lastHookSummary = `${lang === "zh" ? pat.shortZh : pat.shortEn} ${entry.label} | Gape ${gapeStr} | Wire ${wireStr} | Western ${entry.westernApprox} | ${pat.flagshipUrl}`;
    return;
  }

  if (hookMode === "gape") {
    const val = Number($("inp-gape-mm").value);
    if (!Number.isFinite(val) || val < 3.5 || val > 35.0) {
      box.innerHTML = `<div class="k-alert">${lang === "zh" ? "请输入 3.5 mm 至 35.0 mm 之间的钩门宽。" : "Enter a target gape width between 3.5 mm and 35.0 mm."}</div>`;
      lastHookSummary = "";
      return;
    }
    const pref = $("sel-gape-pref").value || "iseama";
    const mI = closestByGape("iseama", val);
    const mC = closestByGape("chinu", val);
    const mM = closestByGape("maruseigo", val);
    const west = westernTiers.reduce((a, b) => Math.abs(b.gapeMidMm - val) < Math.abs(a.gapeMidMm - val) ? b : a);
    const primary = pref === "chinu" ? mC : pref === "maruseigo" ? mM : mI;
    box.innerHTML = `<div class="k-kv-grid">
      <div class="k-kv"><span class="k-kv-lbl">${lang === "zh" ? "首选匹配" : "Primary Match"}</span><span class="k-kv-val">${lang === "zh" ? primary.pat.shortZh : primary.pat.shortEn} ${primary.entry.label}</span></div>
      <div class="k-kv"><span class="k-kv-lbl">${lang === "zh" ? "相近欧美标区间" : "Western Tier"}</span><span class="k-kv-val">${lang === "zh" ? west.labelZh : west.labelEn}</span></div>
    </div>
    <table class="k-table"><thead><tr><th>Pattern</th><th>JP Size</th><th>Gape</th><th>Wire</th><th>Western</th></tr></thead><tbody>
      <tr><td>Iseama</td><td>${mI.entry.label}</td><td>${mI.entry.gapeMm} mm</td><td>${mI.entry.wireMm} mm</td><td>${mI.entry.westernApprox}</td></tr>
      <tr><td>Chinu</td><td>${mC.entry.label}</td><td>${mC.entry.gapeMm} mm</td><td>${mC.entry.wireMm} mm</td><td>${mC.entry.westernApprox}</td></tr>
      <tr><td>Maruseigo</td><td>${mM.entry.label}</td><td>${mM.entry.gapeMm} mm</td><td>${mM.entry.wireMm} mm</td><td>${mM.entry.westernApprox}</td></tr>
    </tbody></table>
    <div class="k-links-row"><a class="k-link-chip" href="${primary.pat.flagshipUrl}" target="_blank" rel="noopener noreferrer">${primary.pat.konaModel}</a></div>`;
    lastHookSummary = `Target Gape ${val.toFixed(1)} mm -> Iseama ${mI.entry.label}, Chinu ${mC.entry.label}, Maruseigo ${mM.entry.label} (${west.labelEn})`;
    return;
  }

  const tier = westernTiers.find((t) => t.id === $("sel-western-tier").value) || westernTiers[2];
  box.innerHTML = `<div class="k-kv-grid">
    <div class="k-kv"><span class="k-kv-lbl">${lang === "zh" ? "长度范围 (A)" : "Length Range (A)"}</span><span class="k-kv-val">${tier.lengthRangeMm}</span></div>
    <div class="k-kv"><span class="k-kv-lbl">${lang === "zh" ? "门宽范围 (B)" : "Gape Range (B)"}</span><span class="k-kv-val">${tier.gapeRangeMm}</span></div>
    <div class="k-kv"><span class="k-kv-lbl">${lang === "zh" ? "线径范围 (D)" : "Wire Dia. (D)"}</span><span class="k-kv-val">${tier.wireRangeMm}</span></div>
    <div class="k-kv"><span class="k-kv-lbl">${lang === "zh" ? "对应日标" : "JP Cross-Ref"}</span><span class="k-kv-val">${lang === "zh" ? tier.jpMatchZh : tier.jpMatchEn}</span></div>
  </div>
  <div class="k-links-row">
    <a class="k-link-chip" href="${tier.url}" target="_blank" rel="noopener noreferrer">${lang === "zh" ? tier.konaSeriesZh : tier.konaSeriesEn}</a>
  </div>`;
  lastHookSummary = `${tier.labelEn} | Length ${tier.lengthRangeMm} | Gape ${tier.gapeRangeMm} | JP: ${tier.jpMatchEn} | ${tier.url}`;
}

function renderCaliper() {
  const pxPerMm = Number($("rng-px-per-mm").value);
  const gapeMm = Number($("rng-true-gape").value);
  $("val-px-per-mm").textContent = `${pxPerMm.toFixed(2)} px/mm`;
  $("val-true-gape").textContent = `${gapeMm.toFixed(1)} mm`;
  $("calib-card-box").style.width = `${roundNum(calibEdgeMm * pxPerMm, 1)}px`;
  $("calib-card-lbl").textContent = calibEdgeMm < 60
    ? (lang === "zh" ? "53.98 mm 银行卡短边" : "53.98 mm Card Height Ref")
    : (lang === "zh" ? "85.60 mm 银行卡长边" : "85.60 mm Bank Card Ref");
  document.querySelectorAll("[data-cedge]").forEach((b) => b.classList.toggle("is-active", Number(b.dataset.cedge) === calibEdgeMm));

  const mI = closestByGape("iseama", gapeMm);
  const mC = closestByGape("chinu", gapeMm);
  const mM = closestByGape("maruseigo", gapeMm);
  const west = westernTiers.reduce((a, b) => Math.abs(b.gapeMidMm - gapeMm) < Math.abs(a.gapeMidMm - gapeMm) ? b : a);

  $("caliper-matches").innerHTML = `<div class="k-kv-grid">
    <div class="k-kv"><span class="k-kv-lbl">Iseama / Chinu</span><span class="k-kv-val">${mI.entry.label} / ${mC.entry.label}</span></div>
    <div class="k-kv"><span class="k-kv-lbl">${lang === "zh" ? "丸世 / 欧美标" : "Maruseigo / Western"}</span><span class="k-kv-val">${mM.entry.label} · ${west.id.replace("_", "/")}</span></div>
  </div>`;

  const gapePx = Math.min(180, gapeMm * pxPerMm);
  const cx = 120;
  const shankX = Math.max(26, cx - gapePx * 0.5);
  const pointX = shankX + gapePx;
  const bottomY = Math.min(182, 58 + gapePx * 1.15);
  const shankTopY = 22;
  const bendMidY = bottomY - gapePx * 0.42;
  const pointTipY = Math.max(shankTopY + 24, bottomY - gapePx * 0.88);
  const dimY = bottomY + 18;
  const lblY = bottomY + 38;
  const svgDraw = $("caliper-draw");
  svgDraw.innerHTML = `
    <rect x="${shankX}" y="${pointTipY - 10}" width="${gapePx}" height="${bottomY - pointTipY + 18}" fill="rgba(37,99,235,0.08)" stroke="#2563eb" stroke-dasharray="4 3" stroke-width="1.2" rx="4" />
    <path d="M ${shankX} ${shankTopY} L ${shankX} ${bendMidY} Q ${shankX} ${bottomY} ${(shankX + pointX) / 2} ${bottomY} Q ${pointX} ${bottomY} ${pointX} ${pointTipY} L ${pointX - 5} ${pointTipY + 7}" fill="none" stroke="#1e293b" stroke-width="${Math.max(2, mI.entry.wireMm * pxPerMm * 0.65)}" stroke-linecap="round" stroke-linejoin="round"/>
    <circle cx="${shankX - 2}" cy="${shankTopY}" r="4.5" fill="none" stroke="#1e293b" stroke-width="2" />
    <line x1="${shankX}" y1="${dimY}" x2="${pointX}" y2="${dimY}" stroke="#2563eb" stroke-width="1.6" />
    <line x1="${shankX}" y1="${dimY - 5}" x2="${shankX}" y2="${dimY + 5}" stroke="#2563eb" stroke-width="1.6" />
    <line x1="${pointX}" y1="${dimY - 5}" x2="${pointX}" y2="${dimY + 5}" stroke="#2563eb" stroke-width="1.6" />
    <text x="${(shankX + pointX) / 2}" y="${lblY}" text-anchor="middle" font-size="12.5" font-weight="700" fill="#0f1d36">${gapeMm.toFixed(1)} mm ${lang === "zh" ? "钩门宽" : "Gape"}</text>
  `;
}

function renderPeTool() {
  const box = $("pe-result-body");
  let row;
  let gouDisp;
  let mmNum;
  let lbMin;
  let lbMax;

  if (lineMode === "gou") {
    const val = Number($("sel-pe-gou").value);
    row = peLineTable.find((r) => r.gou === val) || peLineTable[8];
    gouDisp = `#${row.gou}`;
    mmNum = row.mm;
    lbMin = lineType === "mono" ? row.monoLb : row.peLbMin;
    lbMax = lineType === "mono" ? row.monoLb : row.peLbMax;
  } else {
    const raw = Number($("inp-pe-val").value);
    if (!Number.isFinite(raw) || raw <= 0) {
      box.innerHTML = `<div class="k-alert">${lang === "zh" ? "请输入有效正数。" : "Enter a positive numeric value."}</div>`;
      lastPeSummary = "";
      return;
    }
    if (lineMode === "lb" || lineMode === "kg") {
      const lb = lineMode === "lb" ? raw : raw * KG_TO_LB;
      if (lb < 0.5 || lb > 300) {
        box.innerHTML = `<div class="k-alert">${lang === "zh" ? "拉力范围需在 0.5 – 300 lb。" : "Line test must be 0.5 – 300 lb."}</div>`;
        return;
      }
      row = peLineTable.reduce((a, b) => {
        const am = lineType === "mono" ? a.monoLb : (a.peLbMin + a.peLbMax) / 2;
        const bm = lineType === "mono" ? b.monoLb : (b.peLbMin + b.peLbMax) / 2;
        return Math.abs(bm - lb) < Math.abs(am - lb) ? b : a;
      });
      gouDisp = `~#${row.gou}`;
      mmNum = row.mm;
      lbMin = lbMax = roundNum(lb, 2);
    } else {
      if (raw < 0.04 || raw > 1.25) {
        box.innerHTML = `<div class="k-alert">${lang === "zh" ? "线径需在 0.04 – 1.25 mm。" : "Diameter must be 0.04 – 1.25 mm."}</div>`;
        return;
      }
      const exactGou = (raw / GOU_1_MM) ** 2;
      row = peLineTable.reduce((a, b) => Math.abs(b.gou - exactGou) < Math.abs(a.gou - exactGou) ? b : a);
      const scale = raw > 0.57 ? exactGou / row.gou : 1;
      gouDisp = `#${roundNum(exactGou, 2)} (Std #${row.gou})`;
      mmNum = roundNum(raw, 3);
      lbMin = lineType === "mono" ? roundNum(row.monoLb * scale, 1) : roundNum(row.peLbMin * scale, 0);
      lbMax = lineType === "mono" ? roundNum(row.monoLb * scale, 1) : roundNum(row.peLbMax * scale, 0);
    }
  }

  const lbMid = (lbMin + lbMax) / 2;
  const kgMin = roundNum(lbMin * LB_TO_KG, 1);
  const kgMax = roundNum(lbMax * LB_TO_KG, 1);
  const dragLb = `${roundNum(lbMid * 0.25, 1)}–${roundNum(lbMid * 0.30, 1)} lb`;
  const tier = hookTiers.find((t) => lbMid <= t.maxLb) || hookTiers[hookTiers.length - 1];
  const lbText = lbMin === lbMax ? `${lbMin} lb (${kgMin} kg)` : `${lbMin}–${lbMax} lb (${kgMin}–${kgMax} kg)`;
  const weldedWarn = lineType === "pe" && lbMid >= 25;

  box.innerHTML = `<div class="k-kv-grid">
    <div class="k-kv"><span class="k-kv-lbl">JAFTMA Gou / Dia</span><span class="k-kv-val">${gouDisp} · ${mmNum.toFixed(3)} mm</span></div>
    <div class="k-kv"><span class="k-kv-lbl">${lang === "zh" ? "参考拉力" : "Line Strength"}</span><span class="k-kv-val">${lbText}</span></div>
    <div class="k-kv"><span class="k-kv-lbl">${lang === "zh" ? "25%–30% 推荐泄力" : "25%–30% Strike Drag"}</span><span class="k-kv-val">${dragLb}</span></div>
    <div class="k-kv"><span class="k-kv-lbl">${lang === "zh" ? "建议碳线前导" : "Fluoro Leader"}</span><span class="k-kv-val">${lineType === "pe" ? row.leaderLb : "N/A (Mainline)"}</span></div>
  </div>
  <div class="k-kv"><span class="k-kv-lbl">${lang === "zh" ? "匹配鱼钩线径与型号" : "Recommended Hook Wire & Models"}</span><span class="k-kv-val">${lang === "zh" ? tier.wireZh : tier.wireEn}</span><p class="k-note">${lang === "zh" ? tier.modelsZh : tier.modelsEn}</p></div>
  ${weldedWarn ? `<div class="k-alert">${lang === "zh" ? "高强 PE 编织线零延展，建议选用零缝隙焊眼/全闭眼鱼钩，避免高拉力下割断编织线。" : "Welded-Eye Guard: Zero-stretch PE braid >=25 lb should pair with gap-free welded/closed hook eyes to prevent eye-gap slicing."}</div>` : ""}
  <div class="k-links-row">${tier.links.map((l) => `<a class="k-link-chip" href="${l.url}" target="_blank" rel="noopener noreferrer">${lang === "zh" ? l.labelZh : l.labelEn}</a>`).join("")}</div>`;
  lastPeSummary = `${lineType.toUpperCase()} ${gouDisp} (${mmNum.toFixed(3)} mm) | ${lbText} | Drag ${dragLb} | ${tier.wireEn} | ${tier.links[0].url}`;
}

function renderRegulations() {
  const reg = $("sel-reg-region").value;
  const cat = $("sel-reg-cat").value;
  const items = regulations2026.filter((r) => (reg === "all" || r.region === reg) && (cat === "all" || r.category === cat));
  const list = $("reg-list");
  if (!items.length) {
    list.innerHTML = `<p class="k-note">${lang === "zh" ? "当前筛选条件下无匹配条目，请放宽地区或类别。" : "No matching rules for this filter combination."}</p>`;
    return;
  }
  list.innerHTML = items.map((item) => `
    <article class="k-reg-item">
      <div class="k-reg-meta">
        <span class="k-badge ${item.region === "eu" ? "is-eu" : ""}">${lang === "zh" ? item.regionLabelZh : item.regionLabelEn}</span>
        <span class="k-badge">${item.effectiveDate}</span>
      </div>
      <h3>${lang === "zh" ? item.titleZh : item.titleEn}</h3>
      <p><strong>${lang === "zh" ? "量化红线：" : "Threshold:"}</strong> ${item.threshold}</p>
      <p>${lang === "zh" ? item.summaryZh : item.summaryEn}</p>
      <p><strong>KONA:</strong> ${lang === "zh" ? item.konaSeriesZh : item.konaSeriesEn}</p>
      <div class="k-links-row"><a class="k-link-chip is-ghost" href="${item.url}" target="_blank" rel="noopener noreferrer">${lang === "zh" ? "查看白皮书详情" : "Read Whitepaper"}</a></div>
    </article>
  `).join("");
}

function applyLang() {
  const t = I18N[lang];
  $("hdr-title").textContent = t.hdrTitle;
  $("hdr-sub").textContent = t.hdrSub;
  $("hdr-site-link").textContent = t.siteLink;
  $("hdr-guide-link").textContent = t.guideLink;
  $("tab-btn-hook").textContent = t.tabHook;
  $("tab-btn-caliper").textContent = t.tabCaliper;
  $("tab-btn-pe").textContent = t.tabPe;
  $("tab-btn-reg").textContent = t.tabReg;
  $("t1-input-title").textContent = t.t1Input;
  $("hm-jp").textContent = t.hmJp;
  $("hm-gape").textContent = t.hmGape;
  $("hm-western").textContent = t.hmWest;
  $("lbl-jp-pat").textContent = t.lblJpPat;
  $("lbl-jp-size").textContent = t.lblJpSize;
  $("lbl-gape-mm").textContent = t.lblGapeMm;
  $("lbl-gape-pref").textContent = t.lblGapePref;
  $("lbl-west-tier").textContent = t.lblWestTier;
  $("t1-note").textContent = t.t1Note;
  $("t1-res-title").textContent = t.t1Res;
  $("copy-hook-btn").textContent = t.copy;
  $("copy-pe-btn").textContent = t.copy;
  $("t2-cal-title").textContent = t.t2CalTitle;
  $("t2-cal-desc").textContent = t.t2CalDesc;
  $("ce-width").textContent = t.ceWidth;
  $("ce-height").textContent = t.ceHeight;
  $("t2-gape-title").textContent = t.t2GapeTitle;
  $("t2-stage-title").textContent = t.t2StageTitle;
  $("t2-stage-hint").textContent = t.t2StageHint;
  $("t2-warning").textContent = t.t2Warn;
  $("t3-input-title").textContent = t.t3Input;
  $("lt-pe").textContent = t.ltPe;
  $("lt-mono").textContent = t.ltMono;
  $("lm-gou").textContent = t.lmGou;
  $("lm-lb").textContent = t.lmLb;
  $("lm-kg").textContent = t.lmKg;
  $("lm-mm").textContent = t.lmMm;
  $("lbl-pe-gou").textContent = t.lblPeGou;
  $("t3-note").textContent = t.t3Note;
  $("t3-res-title").textContent = t.t3Res;
  $("lbl-reg-region").textContent = t.lblRegRegion;
  $("lbl-reg-cat").textContent = t.lblRegCat;
  $("ftr-copy").textContent = t.ftrCopy;
  $("ftr-glossary").textContent = t.ftrGlossary;
  $("ftr-oem").textContent = t.ftrOem;
  $("ftr-guides").textContent = t.ftrGuides;
  populateSelectors();
  renderHookConverter();
  renderCaliper();
  renderPeTool();
  renderRegulations();
}

function wireEvents() {
  document.querySelectorAll(".k-tab").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".k-tab").forEach((b) => { b.classList.remove("is-active"); b.setAttribute("aria-selected", "false"); });
      document.querySelectorAll(".k-panel").forEach((p) => { p.classList.remove("is-active"); p.hidden = true; });
      btn.classList.add("is-active");
      btn.setAttribute("aria-selected", "true");
      const panel = $(`panel-${btn.dataset.tab}`);
      panel.classList.add("is-active");
      panel.hidden = false;
    });
  });

  $("lang-toggle").addEventListener("click", () => {
    lang = lang === "en" ? "zh" : "en";
    applyLang();
  });

  document.querySelectorAll("[data-hmode]").forEach((btn) => {
    btn.addEventListener("click", () => {
      hookMode = btn.dataset.hmode;
      document.querySelectorAll("[data-hmode]").forEach((b) => b.classList.toggle("is-active", b === btn));
      $("hm-box-jp").hidden = hookMode !== "jp";
      $("hm-box-gape").hidden = hookMode !== "gape";
      $("hm-box-western").hidden = hookMode !== "western";
      renderHookConverter();
    });
  });

  $("sel-jp-pattern").addEventListener("change", () => { populateJpSizes(); renderHookConverter(); });
  $("sel-jp-size").addEventListener("change", renderHookConverter);
  $("inp-gape-mm").addEventListener("input", renderHookConverter);
  $("sel-gape-pref").addEventListener("change", renderHookConverter);
  $("sel-western-tier").addEventListener("change", renderHookConverter);

  $("rng-px-per-mm").addEventListener("input", renderCaliper);
  $("rng-true-gape").addEventListener("input", renderCaliper);
  document.querySelectorAll("[data-cedge]").forEach((btn) => {
    btn.addEventListener("click", () => {
      calibEdgeMm = Number(btn.dataset.cedge);
      renderCaliper();
    });
  });
  $("px-minus").addEventListener("click", () => { $("rng-px-per-mm").value = Math.max(2.4, Number($("rng-px-per-mm").value) - 0.1).toFixed(2); renderCaliper(); });
  $("px-plus").addEventListener("click", () => { $("rng-px-per-mm").value = Math.min(7.2, Number($("rng-px-per-mm").value) + 0.1).toFixed(2); renderCaliper(); });
  $("gape-minus").addEventListener("click", () => { $("rng-true-gape").value = Math.max(4.0, Number($("rng-true-gape").value) - 0.2).toFixed(1); renderCaliper(); });
  $("gape-plus").addEventListener("click", () => { $("rng-true-gape").value = Math.min(20.0, Number($("rng-true-gape").value) + 0.2).toFixed(1); renderCaliper(); });
  document.querySelectorAll("[data-px]").forEach((b) => b.addEventListener("click", () => { $("rng-px-per-mm").value = b.dataset.px; renderCaliper(); }));

  document.querySelectorAll("[data-ltype]").forEach((btn) => {
    btn.addEventListener("click", () => {
      lineType = btn.dataset.ltype;
      document.querySelectorAll("[data-ltype]").forEach((b) => b.classList.toggle("is-active", b === btn));
      renderPeTool();
    });
  });
  document.querySelectorAll("[data-lmode]").forEach((btn) => {
    btn.addEventListener("click", () => {
      lineMode = btn.dataset.lmode;
      document.querySelectorAll("[data-lmode]").forEach((b) => b.classList.toggle("is-active", b === btn));
      $("lm-box-gou").hidden = lineMode !== "gou";
      $("lm-box-num").hidden = lineMode === "gou";
      if (lineMode === "lb") { $("lbl-pe-val").textContent = "Line Test (lb)"; $("inp-pe-val").value = "30"; }
      else if (lineMode === "kg") { $("lbl-pe-val").textContent = "Line Test (kg)"; $("inp-pe-val").value = "14"; }
      else if (lineMode === "mm") { $("lbl-pe-val").textContent = "Line Diameter (mm)"; $("inp-pe-val").value = "0.235"; }
      renderPeTool();
    });
  });
  $("sel-pe-gou").addEventListener("change", renderPeTool);
  $("inp-pe-val").addEventListener("input", renderPeTool);

  $("sel-reg-region").addEventListener("change", renderRegulations);
  $("sel-reg-cat").addEventListener("change", renderRegulations);

  const wireCopy = (btnId, getter) => {
    $(btnId).addEventListener("click", async () => {
      const txt = getter();
      if (!txt) return;
      try { await navigator.clipboard.writeText(txt); } catch (_) {}
      $(btnId).textContent = I18N[lang].copied;
      setTimeout(() => { $(btnId).textContent = I18N[lang].copy; }, 1400);
    });
  };
  wireCopy("copy-hook-btn", () => lastHookSummary);
  wireCopy("copy-pe-btn", () => lastPeSummary);
}

applyLang();
wireEvents();
