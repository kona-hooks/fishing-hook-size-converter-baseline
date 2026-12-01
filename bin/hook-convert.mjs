#!/usr/bin/env node
import {
  convertJapaneseHook,
  matchByGapeMm,
  convertWesternTier,
  convertPeLine,
  checkHookCompliance,
} from "../src/js/index.mjs";

function printHelp() {
  console.log(`KONA Fishing Hook Baseline CLI (JiangXi KONA Industrial Co., Ltd.)
Usage:
  kona-hook-convert jp <iseama|chinu|maruseigo|sabiki> <size> [--json]
  kona-hook-convert gape <mm> [preferredPattern] [--json]
  kona-hook-convert western <16-14|12-8|6-2|1-2_0|3_0-10_0> [--json]
  kona-hook-convert pe <gou> [--mono] [--json]
  kona-hook-convert pe --lb <lb> | --kg <kg> | --mm <mm> [--mono] [--json]
  kona-hook-convert compliance [all|eu|us|ca|uk|igfa] [all|lead_free|barbless|tournament] [--json]`);
}

function getFlagValue(args, flag) {
  const idx = args.indexOf(flag);
  if (idx === -1 || idx + 1 >= args.length) return null;
  return args[idx + 1];
}

const rawArgs = process.argv.slice(2);
const asJson = rawArgs.includes("--json");
const isMono = rawArgs.includes("--mono");
const args = rawArgs.filter((a) => a !== "--json" && a !== "--mono");

if (args.length === 0 || args[0] === "-h" || args[0] === "--help") {
  printHelp();
  process.exit(0);
}

const cmd = args[0];

try {
  let result;
  if (cmd === "jp") {
    if (args.length < 3) throw new Error("Usage: kona-hook-convert jp <pattern> <size>");
    result = convertJapaneseHook(args[1], args[2]);
  } else if (cmd === "gape") {
    if (args.length < 2) throw new Error("Usage: kona-hook-convert gape <mm> [pattern]");
    result = matchByGapeMm(args[1], args[2] || "iseama");
  } else if (cmd === "western") {
    if (args.length < 2) throw new Error("Usage: kona-hook-convert western <tierId>");
    result = convertWesternTier(args[1]);
  } else if (cmd === "pe") {
    const lb = getFlagValue(args, "--lb");
    const kg = getFlagValue(args, "--kg");
    const mm = getFlagValue(args, "--mm");
    const gou = !lb && !kg && !mm ? args[1] : null;
    result = convertPeLine({ gou, lb, kg, mm, lineType: isMono ? "mono" : "pe" });
  } else if (cmd === "compliance") {
    result = checkHookCompliance({ region: args[1] || "all", category: args[2] || "all" });
  } else {
    throw new Error(`Unknown command "${cmd}". Run with --help for usage.`);
  }

  if (asJson) {
    console.log(JSON.stringify(result, null, 2));
  } else if (cmd === "jp") {
    console.log(`${result.patternEn} | ${result.jpLabel}`);
    if (result.approxGapeMm !== null) {
      console.log(`Approx. Gape: ~${result.approxGapeMm} mm | Wire: ~${result.approxWireMm} mm | Western: ${result.westernApprox}`);
    } else {
      console.log(`Western Cross-Ref: ${result.westernApprox}`);
    }
    console.log(`KONA Model: ${result.konaReferenceModel}`);
    console.log(`Reference:  ${result.konaReferenceUrl}`);
  } else if (cmd === "gape") {
    console.log(`Target Gape: ${result.targetGapeMm} mm -> Western Tier: ${result.westernTier.labelEn}`);
    for (const [k, m] of Object.entries(result.matches)) {
      console.log(`  - ${k}: ${m.jpLabel} (~${m.approxGapeMm} mm gape, ~${m.approxWireMm} mm wire, Western ${m.westernApprox})`);
    }
  } else if (cmd === "western") {
    console.log(`${result.labelEn}`);
    console.log(`Length: ${result.lengthRangeMm} | Gape: ${result.gapeRangeMm} | Wire: ${result.wireRangeMm}`);
    console.log(`JP Ref: ${result.jpMatchEn}`);
    console.log(`KONA:   ${result.konaSeriesEn} (${result.url})`);
  } else if (cmd === "pe") {
    console.log(`${result.lineType.toUpperCase()} #${result.gouNumeric} | Diameter: ${result.diameterMm} mm (${result.diameterMil} mil)`);
    console.log(`Strength: ${result.lbMin}-${result.lbMax} lb (${result.kgMin}-${result.kgMax} kg) | 25-30% Drag: ${result.strikeDrag25to30Lb.join("-")} lb`);
    console.log(`Hook Wire: ${result.hookTier.wireEn}`);
    console.log(`Models:    ${result.hookTier.modelsEn}`);
    if (result.weldedEyeRequiredAlert) console.log("Alert: PE >= 25 lb requires gap-free welded/closed hook eye.");
  } else if (cmd === "compliance") {
    for (const item of result) {
      console.log(`[${item.region.toUpperCase()} | ${item.effectiveDate}] ${item.titleEn}`);
      console.log(`  Threshold: ${item.threshold}`);
      console.log(`  Ref: ${item.url}`);
    }
  }
} catch (err) {
  console.error(`Error: ${err.message}`);
  process.exit(1);
}
