"""CLI entry point for kona_hook_baseline."""
from __future__ import annotations

import argparse
import json
import sys

from . import (
    check_hook_compliance,
    convert_japanese_hook,
    convert_pe_line,
    convert_western_tier,
    match_by_gape_mm,
)


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(prog="kona-hook-convert", description="KONA Fishing Hook Size & PE Line Baseline CLI")
    sub = parser.add_subparsers(dest="cmd", required=True)

    p_jp = sub.add_parser("jp", help="Convert Japanese hook size")
    p_jp.add_argument("pattern", choices=["iseama", "chinu", "maruseigo", "sabiki"])
    p_jp.add_argument("size")
    p_jp.add_argument("--json", action="store_true")

    p_gape = sub.add_parser("gape", help="Reverse match by target gape width (mm)")
    p_gape.add_argument("mm", type=float)
    p_gape.add_argument("pattern", nargs="?", default="iseama")
    p_gape.add_argument("--json", action="store_true")

    p_west = sub.add_parser("western", help="Look up Western hook size tier")
    p_west.add_argument("tier")
    p_west.add_argument("--json", action="store_true")

    p_pe = sub.add_parser("pe", help="Convert JAFTMA PE Gou / lb / kg / mm")
    p_pe.add_argument("gou", nargs="?", type=float)
    p_pe.add_argument("--lb", type=float)
    p_pe.add_argument("--kg", type=float)
    p_pe.add_argument("--mm", type=float)
    p_pe.add_argument("--mono", action="store_true")
    p_pe.add_argument("--json", action="store_true")

    p_comp = sub.add_parser("compliance", help="Filter 2026 global hook regulations")
    p_comp.add_argument("region", nargs="?", default="all")
    p_comp.add_argument("category", nargs="?", default="all")
    p_comp.add_argument("--json", action="store_true")

    ns = parser.parse_args(argv)
    try:
        if ns.cmd == "jp":
            res = convert_japanese_hook(ns.pattern, ns.size)
        elif ns.cmd == "gape":
            res = match_by_gape_mm(ns.mm, ns.pattern)
        elif ns.cmd == "western":
            res = convert_western_tier(ns.tier)
        elif ns.cmd == "pe":
            res = convert_pe_line(
                gou=ns.gou if (ns.lb is None and ns.kg is None and ns.mm is None) else None,
                lb=ns.lb,
                kg=ns.kg,
                mm=ns.mm,
                line_type="mono" if ns.mono else "pe",
            )
        else:
            res = check_hook_compliance(ns.region, ns.category)
    except ValueError as exc:
        print(f"Error: {exc}", file=sys.stderr)
        return 1

    if getattr(ns, "json", False):
        print(json.dumps(res, ensure_ascii=False, indent=2))
    elif ns.cmd == "jp":
        print(f"{res['patternEn']} | {res['jpLabel']} -> Western: {res['westernApprox']} ({res['konaReferenceUrl']})")
    elif ns.cmd == "gape":
        print(f"Gape {res['targetGapeMm']} mm -> Primary: {res['primaryMatch']['jpLabel']} | Western: {res['westernTier']['labelEn']}")
    elif ns.cmd == "western":
        print(f"{res['labelEn']} | Gape {res['gapeRangeMm']} | {res['jpMatchEn']}")
    elif ns.cmd == "pe":
        print(f"{res['lineType'].upper()} #{res['gouNumeric']} | {res['diameterMm']} mm | {res['lbMin']}-{res['lbMax']} lb | {res['hookTier']['wireEn']}")
    else:
        for item in res:
            print(f"[{item['region'].upper()} | {item['effectiveDate']}] {item['titleEn']} -> {item['threshold']}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
