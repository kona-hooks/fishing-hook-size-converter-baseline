import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const DATA_PATH = resolve(__dirname, "../../data/hook_baseline.json");
const BASELINE = JSON.parse(readFileSync(DATA_PATH, "utf-8"));

export const LB_TO_KG = BASELINE.constants.LB_TO_KG;
export const KG_TO_LB = 1 / LB_TO_KG;
export const GOU_1_MM = BASELINE.constants.GOU_1_MM;
export const MM_TO_INCH = BASELINE.constants.MM_TO_INCH;
export const KONA_URLS = BASELINE.sourceUrls;
export const JP_PATTERNS = BASELINE.jpPatterns;
export const WESTERN_TIERS = BASELINE.westernTiers;
export const PE_LINE_TABLE = BASELINE.peLineTable;
export const HOOK_TIERS = BASELINE.hookTiers;
export const METALLURGY_REF = BASELINE.metallurgyRef;
export const REGULATIONS_2026 = BASELINE.regulations2026;

export function roundNum(val, decimals = 2) {
  const f = 10 ** decimals;
  return Math.round((val + Number.EPSILON) * f) / f;
}

export function convertJapaneseHook(patternId = "iseama", jpSizeKey = "8") {
  const key = String(patternId || "").trim().toLowerCase();
  const pat = JP_PATTERNS[key];
  if (!pat) {
    throw new RangeError(`Unknown Japanese hook pattern "${patternId}". Valid patterns: ${Object.keys(JP_PATTERNS).join(", ")}`);
  }
  const sizeKey = String(jpSizeKey ?? "").trim();
  const entry = pat.sizes.find((s) => s.key === sizeKey);
  if (!entry) {
    throw new RangeError(`Unknown size key "${jpSizeKey}" for ${pat.shortEn}. Valid keys: ${pat.sizes.map((s) => s.key).join(", ")}`);
  }
  return {
    patternId: pat.id,
    patternEn: pat.nameEn,
    patternZh: pat.nameZh,
    sizeKey: entry.key,
    jpLabel: entry.label,
    approxGapeMm: entry.gapeMm,
    approxWireMm: entry.wireMm,
    isPlus: Boolean(entry.isPlus),
    westernApprox: entry.westernApprox,
    typicalUseEn: entry.useEn,
    konaReferenceModel: pat.konaModel,
    konaReferenceUrl: pat.flagshipUrl,
    seriesUrl: pat.seriesUrl,
  };
}

function closestPatternMatch(patternId, gapeMm) {
  const pat = JP_PATTERNS[patternId];
  let best = pat.sizes[0];
  let bestDiff = Infinity;
  for (const s of pat.sizes) {
    if (typeof s.gapeMm !== "number") continue;
    const diff = Math.abs(s.gapeMm - gapeMm);
    if (diff < bestDiff) {
      best = s;
      bestDiff = diff;
    }
  }
  return {
    patternId,
    jpLabel: best.label,
    sizeKey: best.key,
    approxGapeMm: best.gapeMm,
    approxWireMm: best.wireMm,
    westernApprox: best.westernApprox,
    diffMm: roundNum(bestDiff, 2),
    konaReferenceUrl: pat.flagshipUrl,
  };
}

export function matchByGapeMm(gapeMm, preferredPatternId = "iseama") {
  const num = Number(gapeMm);
  if (gapeMm === "" || gapeMm === null || gapeMm === undefined || !Number.isFinite(num) || num < 3.5 || num > 35.0) {
    throw new RangeError("Target gape width must be a finite number between 3.5 mm and 35.0 mm.");
  }
  const matches = {
    iseama: closestPatternMatch("iseama", num),
    chinu: closestPatternMatch("chinu", num),
    maruseigo: closestPatternMatch("maruseigo", num),
  };
  let bestWestern = WESTERN_TIERS[0];
  let bestDiff = Infinity;
  for (const tier of WESTERN_TIERS) {
    const diff = Math.abs(tier.gapeMidMm - num);
    if (diff < bestDiff) {
      bestWestern = tier;
      bestDiff = diff;
    }
  }
  const primaryId = matches[preferredPatternId] ? preferredPatternId : "iseama";
  return {
    targetGapeMm: roundNum(num, 2),
    primaryMatch: matches[primaryId],
    matches,
    westernTier: bestWestern,
    aboveChartMax: num > 16.5,
  };
}

export function convertWesternTier(tierId = "6-2") {
  const tier = WESTERN_TIERS.find((t) => t.id === String(tierId));
  if (!tier) {
    throw new RangeError(`Unknown Western tier "${tierId}". Valid tiers: ${WESTERN_TIERS.map((t) => t.id).join(", ")}`);
  }
  return { ...tier };
}

function findClosestPeByGou(gouVal) {
  let best = PE_LINE_TABLE[0];
  let bestDiff = Infinity;
  for (const row of PE_LINE_TABLE) {
    const diff = Math.abs(row.gou - gouVal);
    if (diff < bestDiff) {
      best = row;
      bestDiff = diff;
    }
  }
  return best;
}

function findClosestPeByLb(lbVal, lineType) {
  let best = PE_LINE_TABLE[0];
  let bestDiff = Infinity;
  for (const row of PE_LINE_TABLE) {
    const mid = lineType === "mono" ? row.monoLb : (row.peLbMin + row.peLbMax) / 2;
    const diff = Math.abs(mid - lbVal);
    if (diff < bestDiff) {
      best = row;
      bestDiff = diff;
    }
  }
  return best;
}

export function convertPeLine({ gou = null, lb = null, kg = null, mm = null, lineType = "pe" } = {}) {
  const type = lineType === "mono" ? "mono" : "pe";
  const provided = [gou, lb, kg, mm].filter((v) => v !== null && v !== undefined && String(v).trim() !== "").length;
  if (provided === 0) {
    throw new RangeError("Provide one of { gou, lb, kg, mm }.");
  }

  let gouNumeric;
  let mmNumeric;
  let lbMin;
  let lbMax;
  let matchedRow;

  if (gou !== null && gou !== undefined && String(gou).trim() !== "") {
    const val = Number(gou);
    if (!Number.isFinite(val) || val < 0.1 || val > 20) {
      throw new RangeError("PE Gou value must be between 0.1 and 20.");
    }
    matchedRow = PE_LINE_TABLE.find((r) => r.gou === val) || findClosestPeByGou(val);
    gouNumeric = val;
    const exactMatch = matchedRow.gou === val;
    mmNumeric = exactMatch ? matchedRow.mm : roundNum(GOU_1_MM * Math.sqrt(val), 3);
    const scale = exactMatch ? 1 : val / matchedRow.gou;
    lbMin = type === "mono" ? roundNum(matchedRow.monoLb * scale, 1) : roundNum(matchedRow.peLbMin * scale, 1);
    lbMax = type === "mono" ? roundNum(matchedRow.monoLb * scale, 1) : roundNum(matchedRow.peLbMax * scale, 1);
  } else if (lb !== null && lb !== undefined && String(lb).trim() !== "") {
    const val = Number(lb);
    if (!Number.isFinite(val) || val < 0.5 || val > 300) {
      throw new RangeError("Line strength (lb) must be between 0.5 and 300 lb.");
    }
    matchedRow = findClosestPeByLb(val, type);
    gouNumeric = matchedRow.gou;
    mmNumeric = matchedRow.mm;
    lbMin = roundNum(val, 2);
    lbMax = roundNum(val, 2);
  } else if (kg !== null && kg !== undefined && String(kg).trim() !== "") {
    const val = Number(kg);
    if (!Number.isFinite(val) || val < 0.2 || val > 140) {
      throw new RangeError("Line strength (kg) must be between 0.2 and 140 kg.");
    }
    const exactLb = val * KG_TO_LB;
    matchedRow = findClosestPeByLb(exactLb, type);
    gouNumeric = matchedRow.gou;
    mmNumeric = matchedRow.mm;
    lbMin = roundNum(exactLb, 2);
    lbMax = roundNum(exactLb, 2);
  } else {
    const val = Number(mm);
    if (!Number.isFinite(val) || val < 0.04 || val > 1.25) {
      throw new RangeError("Line diameter (mm) must be between 0.04 and 1.25 mm.");
    }
    const exactGou = (val / GOU_1_MM) ** 2;
    matchedRow = findClosestPeByGou(exactGou);
    gouNumeric = roundNum(exactGou, 2);
    mmNumeric = roundNum(val, 3);
    const scale = val > 0.57 ? exactGou / matchedRow.gou : 1;
    lbMin = type === "mono" ? roundNum(matchedRow.monoLb * scale, 1) : roundNum(matchedRow.peLbMin * scale, 0);
    lbMax = type === "mono" ? roundNum(matchedRow.monoLb * scale, 1) : roundNum(matchedRow.peLbMax * scale, 0);
  }

  const lbMid = (lbMin + lbMax) / 2;
  const kgMin = roundNum(lbMin * LB_TO_KG, 1);
  const kgMax = roundNum(lbMax * LB_TO_KG, 1);
  const hookTier = HOOK_TIERS.find((t) => lbMid <= t.maxLb) || HOOK_TIERS[HOOK_TIERS.length - 1];

  return {
    lineType: type,
    gouNumeric,
    nearestStandardGou: matchedRow.gou,
    diameterMm: mmNumeric,
    diameterMil: roundNum(mmNumeric * MM_TO_INCH * 1000, 1),
    lbMin,
    lbMax,
    lbMid: roundNum(lbMid, 2),
    kgMin,
    kgMax,
    suggestedFluoroLeader: type === "pe" ? matchedRow.leaderLb : null,
    strikeDrag25to30Lb: [roundNum(lbMid * 0.25, 1), roundNum(lbMid * 0.30, 1)],
    weldedEyeRequiredAlert: type === "pe" && lbMid >= 25,
    hookTier,
  };
}

export function checkHookCompliance({ region = "all", category = "all" } = {}) {
  const regKey = String(region || "all").trim().toLowerCase();
  const catKey = String(category || "all").trim().toLowerCase();
  const validRegions = new Set(["all", "eu", "us", "ca", "uk", "igfa"]);
  const validCats = new Set(["all", "lead_free", "barbless", "tournament"]);
  if (!validRegions.has(regKey)) {
    throw new RangeError(`Unknown region "${region}". Valid: all, eu, us, ca, uk, igfa.`);
  }
  if (!validCats.has(catKey)) {
    throw new RangeError(`Unknown category "${category}". Valid: all, lead_free, barbless, tournament.`);
  }
  return REGULATIONS_2026.filter((item) => {
    const regOk = regKey === "all" || item.region === regKey;
    const catOk = catKey === "all" || item.category === catKey;
    return regOk && catOk;
  });
}
