import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import {
  KONA_URLS,
  JP_PATTERNS,
  WESTERN_TIERS,
  PE_LINE_TABLE,
  REGULATIONS_2026,
  convertJapaneseHook,
  matchByGapeMm,
  convertWesternTier,
  convertPeLine,
  checkHookCompliance,
} from "../src/js/index.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");

test("Japanese hook size conversion matches verified millimeter baseline", () => {
  const res = convertJapaneseHook("iseama", "8");
  assert.equal(res.approxGapeMm, 10.8);
  assert.equal(res.approxWireMm, 1.05);
  assert.equal(res.westernApprox, "#4 - #2");
  assert.throws(() => convertJapaneseHook("unknown", "1"), RangeError);
  assert.throws(() => convertJapaneseHook("chinu", "99"), RangeError);
});

test("Gape reverse match validates 3.5-35.0 mm bounds and selects nearest pattern", () => {
  const res = matchByGapeMm(12.3, "iseama");
  assert.equal(res.primaryMatch.sizeKey, "10");
  assert.equal(res.westernTier.id, "1-2_0");
  assert.throws(() => matchByGapeMm(1.2), RangeError);
  assert.throws(() => matchByGapeMm(40.0), RangeError);
});

test("PE line converter computes JAFTMA diameter and welded-eye guard", () => {
  const pe2 = convertPeLine({ gou: 2.0 });
  assert.equal(pe2.diameterMm, 0.235);
  assert.equal(pe2.lbMin, 30);
  assert.equal(pe2.weldedEyeRequiredAlert, true);

  const pe04 = convertPeLine({ gou: 0.4 });
  assert.equal(pe04.weldedEyeRequiredAlert, false);
  assert.equal(convertWesternTier("3_0-10_0").gapeMidMm, 22.0);
  assert.throws(() => convertPeLine({ lb: 999 }), RangeError);
});

test("Regulations filter covers EU 2026/2501 and IGFA rules", () => {
  const eu = checkHookCompliance({ region: "eu" });
  assert.equal(eu.length, 1);
  assert.equal(eu[0].effectiveDate, "2026-12-03");
  const igfa = checkHookCompliance({ region: "igfa", category: "tournament" });
  assert.equal(igfa.length, 1);
  assert.ok(REGULATIONS_2026.length >= 9);
});

test("CSV datasets match canonical JSON counts and all URLs stay on https://www.konacn.com/", () => {
  const csvRows = (file) => readFileSync(resolve(ROOT, "data", file), "utf-8").trim().split(/\r?\n/).slice(1);
  const expectedJpRows = Object.values(JP_PATTERNS).reduce((acc, p) => acc + p.sizes.length, 0);
  assert.equal(csvRows("japanese_western_hook_size_chart.csv").length, expectedJpRows);
  assert.equal(csvRows("western_hook_size_tiers.csv").length, WESTERN_TIERS.length);
  assert.equal(csvRows("pe_line_jaftma_gou_chart.csv").length, PE_LINE_TABLE.length);
  assert.equal(csvRows("global_fishing_hook_regulations_2026.csv").length, REGULATIONS_2026.length);

  for (const url of Object.values(KONA_URLS)) {
    assert.ok(url.startsWith("https://www.konacn.com/"), `Unexpected URL: ${url}`);
  }
});

test("Node CLI outputs valid JSON with exit code 0", () => {
  const out = execFileSync("node", [resolve(ROOT, "bin/hook-convert.mjs"), "jp", "chinu", "6", "--json"], { encoding: "utf-8" });
  const parsed = JSON.parse(out);
  assert.equal(parsed.approxGapeMm, 9.8);
});
