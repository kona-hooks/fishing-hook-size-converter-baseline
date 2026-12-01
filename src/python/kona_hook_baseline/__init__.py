"""Zero-dependency Python API for KONA fishing hook size & PE line baseline."""
from __future__ import annotations

import json
import math
from pathlib import Path
from typing import Any, Dict, List, Optional

def _load_baseline() -> Dict[str, Any]:
    here = Path(__file__).resolve()
    candidates = [
        here.parents[3] / "data" / "hook_baseline.json",
        here.parent / "hook_baseline.json",
    ]
    for path in candidates:
        if path.is_file():
            return json.loads(path.read_text(encoding="utf-8"))
    raise FileNotFoundError("Could not locate hook_baseline.json")

BASELINE: Dict[str, Any] = _load_baseline()
LB_TO_KG: float = float(BASELINE["constants"]["LB_TO_KG"])
KG_TO_LB: float = 1.0 / LB_TO_KG
GOU_1_MM: float = float(BASELINE["constants"]["GOU_1_MM"])
MM_TO_INCH: float = float(BASELINE["constants"]["MM_TO_INCH"])
KONA_URLS: Dict[str, str] = BASELINE["sourceUrls"]
JP_PATTERNS: Dict[str, Any] = BASELINE["jpPatterns"]
WESTERN_TIERS: List[Dict[str, Any]] = BASELINE["westernTiers"]
PE_LINE_TABLE: List[Dict[str, Any]] = BASELINE["peLineTable"]
HOOK_TIERS: List[Dict[str, Any]] = BASELINE["hookTiers"]
METALLURGY_REF: List[Dict[str, Any]] = BASELINE["metallurgyRef"]
REGULATIONS_2026: List[Dict[str, Any]] = BASELINE["regulations2026"]


def convert_japanese_hook(pattern_id: str = "iseama", jp_size_key: str = "8") -> Dict[str, Any]:
    key = str(pattern_id or "").strip().lower()
    if key not in JP_PATTERNS:
        raise ValueError(f"Unknown Japanese hook pattern '{pattern_id}'. Valid: {', '.join(JP_PATTERNS.keys())}")
    pat = JP_PATTERNS[key]
    size_key = str(jp_size_key or "").strip()
    entry = next((s for s in pat["sizes"] if s["key"] == size_key), None)
    if entry is None:
        valid = ", ".join(s["key"] for s in pat["sizes"])
        raise ValueError(f"Unknown size '{jp_size_key}' for {pat['shortEn']}. Valid: {valid}")
    return {
        "patternId": pat["id"],
        "patternEn": pat["nameEn"],
        "patternZh": pat["nameZh"],
        "sizeKey": entry["key"],
        "jpLabel": entry["label"],
        "approxGapeMm": entry["gapeMm"],
        "approxWireMm": entry["wireMm"],
        "isPlus": bool(entry.get("isPlus")),
        "westernApprox": entry["westernApprox"],
        "typicalUseEn": entry["useEn"],
        "konaReferenceModel": pat["konaModel"],
        "konaReferenceUrl": pat["flagshipUrl"],
        "seriesUrl": pat["seriesUrl"],
    }


def _closest_pattern(pattern_id: str, gape_mm: float) -> Dict[str, Any]:
    pat = JP_PATTERNS[pattern_id]
    numeric_sizes = [s for s in pat["sizes"] if isinstance(s.get("gapeMm"), (int, float))]
    best = min(numeric_sizes, key=lambda s: abs(float(s["gapeMm"]) - gape_mm))
    return {
        "patternId": pattern_id,
        "jpLabel": best["label"],
        "sizeKey": best["key"],
        "approxGapeMm": best["gapeMm"],
        "approxWireMm": best["wireMm"],
        "westernApprox": best["westernApprox"],
        "diffMm": round(abs(float(best["gapeMm"]) - gape_mm), 2),
        "konaReferenceUrl": pat["flagshipUrl"],
    }


def match_by_gape_mm(gape_mm: float, preferred_pattern_id: str = "iseama") -> Dict[str, Any]:
    try:
        val = float(gape_mm)
    except (TypeError, ValueError) as exc:
        raise ValueError("Target gape width must be a number between 3.5 and 35.0 mm.") from exc
    if not math.isfinite(val) or val < 3.5 or val > 35.0:
        raise ValueError("Target gape width must be between 3.5 mm and 35.0 mm.")
    matches = {
        "iseama": _closest_pattern("iseama", val),
        "chinu": _closest_pattern("chinu", val),
        "maruseigo": _closest_pattern("maruseigo", val),
    }
    western_tier = min(WESTERN_TIERS, key=lambda t: abs(float(t["gapeMidMm"]) - val))
    primary_id = preferred_pattern_id if preferred_pattern_id in matches else "iseama"
    return {
        "targetGapeMm": round(val, 2),
        "primaryMatch": matches[primary_id],
        "matches": matches,
        "westernTier": western_tier,
        "aboveChartMax": val > 16.5,
    }


def convert_western_tier(tier_id: str = "6-2") -> Dict[str, Any]:
    tier = next((t for t in WESTERN_TIERS if t["id"] == str(tier_id)), None)
    if tier is None:
        valid = ", ".join(t["id"] for t in WESTERN_TIERS)
        raise ValueError(f"Unknown Western tier '{tier_id}'. Valid: {valid}")
    return dict(tier)


def convert_pe_line(
    *,
    gou: Optional[float] = None,
    lb: Optional[float] = None,
    kg: Optional[float] = None,
    mm: Optional[float] = None,
    line_type: str = "pe",
) -> Dict[str, Any]:
    ltype = "mono" if line_type == "mono" else "pe"
    if gou is None and lb is None and kg is None and mm is None:
        raise ValueError("Provide one of gou, lb, kg, or mm.")

    if gou is not None:
        val = float(gou)
        if not math.isfinite(val) or val < 0.1 or val > 20.0:
            raise ValueError("PE Gou value must be between 0.1 and 20.")
        matched = next((r for r in PE_LINE_TABLE if float(r["gou"]) == val), None)
        if matched is None:
            matched = min(PE_LINE_TABLE, key=lambda r: abs(float(r["gou"]) - val))
        exact = float(matched["gou"]) == val
        gou_num = val
        mm_num = float(matched["mm"]) if exact else round(GOU_1_MM * math.sqrt(val), 3)
        scale = 1.0 if exact else val / float(matched["gou"])
        if ltype == "mono":
            lb_min = lb_max = round(float(matched["monoLb"]) * scale, 1)
        else:
            lb_min = round(float(matched["peLbMin"]) * scale, 1)
            lb_max = round(float(matched["peLbMax"]) * scale, 1)
    elif lb is not None:
        val = float(lb)
        if not math.isfinite(val) or val < 0.5 or val > 300.0:
            raise ValueError("Line strength (lb) must be between 0.5 and 300 lb.")
        matched = min(
            PE_LINE_TABLE,
            key=lambda r: abs((float(r["monoLb"]) if ltype == "mono" else (r["peLbMin"] + r["peLbMax"]) / 2.0) - val),
        )
        gou_num = float(matched["gou"])
        mm_num = float(matched["mm"])
        lb_min = lb_max = round(val, 2)
    elif kg is not None:
        val = float(kg)
        if not math.isfinite(val) or val < 0.2 or val > 140.0:
            raise ValueError("Line strength (kg) must be between 0.2 and 140 kg.")
        exact_lb = val * KG_TO_LB
        matched = min(
            PE_LINE_TABLE,
            key=lambda r: abs((float(r["monoLb"]) if ltype == "mono" else (r["peLbMin"] + r["peLbMax"]) / 2.0) - exact_lb),
        )
        gou_num = float(matched["gou"])
        mm_num = float(matched["mm"])
        lb_min = lb_max = round(exact_lb, 2)
    else:
        val = float(mm)  # type: ignore[arg-type]
        if not math.isfinite(val) or val < 0.04 or val > 1.25:
            raise ValueError("Line diameter (mm) must be between 0.04 and 1.25 mm.")
        exact_gou = (val / GOU_1_MM) ** 2
        matched = min(PE_LINE_TABLE, key=lambda r: abs(float(r["gou"]) - exact_gou))
        gou_num = round(exact_gou, 2)
        mm_num = round(val, 3)
        scale = (exact_gou / float(matched["gou"])) if val > 0.57 else 1.0
        if ltype == "mono":
            lb_min = lb_max = round(float(matched["monoLb"]) * scale, 1)
        else:
            lb_min = round(float(matched["peLbMin"]) * scale, 0)
            lb_max = round(float(matched["peLbMax"]) * scale, 0)

    lb_mid = (lb_min + lb_max) / 2.0
    hook_tier = next((t for t in HOOK_TIERS if lb_mid <= float(t["maxLb"])), HOOK_TIERS[-1])
    return {
        "lineType": ltype,
        "gouNumeric": gou_num,
        "nearestStandardGou": matched["gou"],
        "diameterMm": mm_num,
        "diameterMil": round(mm_num * MM_TO_INCH * 1000, 1),
        "lbMin": lb_min,
        "lbMax": lb_max,
        "lbMid": round(lb_mid, 2),
        "kgMin": round(lb_min * LB_TO_KG, 1),
        "kgMax": round(lb_max * LB_TO_KG, 1),
        "suggestedFluoroLeader": matched["leaderLb"] if ltype == "pe" else None,
        "strikeDrag25to30Lb": [round(lb_mid * 0.25, 1), round(lb_mid * 0.30, 1)],
        "weldedEyeRequiredAlert": ltype == "pe" and lb_mid >= 25.0,
        "hookTier": hook_tier,
    }


def check_hook_compliance(region: str = "all", category: str = "all") -> List[Dict[str, Any]]:
    reg_key = str(region or "all").strip().lower()
    cat_key = str(category or "all").strip().lower()
    if reg_key not in {"all", "eu", "us", "ca", "uk", "igfa"}:
        raise ValueError(f"Unknown region '{region}'. Valid: all, eu, us, ca, uk, igfa.")
    if cat_key not in {"all", "lead_free", "barbless", "tournament"}:
        raise ValueError(f"Unknown category '{category}'. Valid: all, lead_free, barbless, tournament.")
    return [
        item for item in REGULATIONS_2026
        if (reg_key == "all" or item["region"] == reg_key)
        and (cat_key == "all" or item["category"] == cat_key)
    ]
