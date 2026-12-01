import csv
import json
import subprocess
import sys
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "src" / "python"))

from kona_hook_baseline import (  # noqa: E402
    JP_PATTERNS,
    KONA_URLS,
    PE_LINE_TABLE,
    REGULATIONS_2026,
    WESTERN_TIERS,
    check_hook_compliance,
    convert_japanese_hook,
    convert_pe_line,
    convert_western_tier,
    match_by_gape_mm,
)


class KonaHookBaselineTests(unittest.TestCase):
    def test_japanese_lookup_and_bounds(self):
        res = convert_japanese_hook("iseama", "8")
        self.assertEqual(res["approxGapeMm"], 10.8)
        self.assertEqual(res["westernApprox"], "#4 - #2")
        with self.assertRaises(ValueError):
            convert_japanese_hook("maruseigo", "99")

    def test_gape_and_western(self):
        res = match_by_gape_mm(13.0, "chinu")
        self.assertEqual(res["primaryMatch"]["sizeKey"], "10")
        self.assertEqual(convert_western_tier("6-2")["gapeMidMm"], 10.0)
        with self.assertRaises(ValueError):
            match_by_gape_mm(50.0)

    def test_pe_and_compliance(self):
        pe = convert_pe_line(gou=3.0)
        self.assertEqual(pe["diameterMm"], 0.285)
        self.assertTrue(pe["weldedEyeRequiredAlert"])
        eu = check_hook_compliance(region="eu")
        self.assertEqual(len(eu), 1)
        self.assertEqual(eu[0]["effectiveDate"], "2026-12-03")

    def test_csv_parity_and_urls(self):
        with (ROOT / "data" / "pe_line_jaftma_gou_chart.csv").open(encoding="utf-8") as f:
            rows = list(csv.DictReader(f))
        self.assertEqual(len(rows), len(PE_LINE_TABLE))
        self.assertEqual(len(WESTERN_TIERS), 5)
        self.assertGreaterEqual(len(REGULATIONS_2026), 9)
        for u in KONA_URLS.values():
            self.assertTrue(u.startswith("https://www.konacn.com/"))
        total_jp = sum(len(p["sizes"]) for p in JP_PATTERNS.values())
        with (ROOT / "data" / "japanese_western_hook_size_chart.csv").open(encoding="utf-8") as f:
            self.assertEqual(len(list(csv.DictReader(f))), total_jp)

    def test_python_cli_smoke(self):
        proc = subprocess.run(
            [sys.executable, "-m", "kona_hook_baseline", "pe", "--lb", "40", "--json"],
            cwd=ROOT,
            env={"PYTHONPATH": str(ROOT / "src" / "python")},
            capture_output=True,
            text=True,
            check=True,
        )
        data = json.loads(proc.stdout)
        self.assertTrue(data["weldedEyeRequiredAlert"])


if __name__ == "__main__":
    unittest.main()
