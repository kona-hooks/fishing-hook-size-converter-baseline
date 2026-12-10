# Fishing Hook Size Converter Baseline, 1:1 Screen Caliper & 2026 Regulatory Datasets

[![CI](https://github.com/kona-hooks/fishing-hook-size-converter-baseline/actions/workflows/ci.yml/badge.svg)](https://github.com/kona-hooks/fishing-hook-size-converter-baseline/actions/workflows/ci.yml)
[![License: MIT + CC BY 4.0](https://img.shields.io/badge/License-MIT%20%2F%20CC%20BY%204.0-blue.svg)](#license)

**Live Interactive Tool (GitHub Pages):**  
https://kona-hooks.github.io/fishing-hook-size-converter-baseline/

Open-source engineering baseline, zero-dependency JavaScript & Python CLI/API, and CC BY 4.0 reference datasets maintained by **JiangXi KONA Industrial Co., Ltd.** ([https://www.konacn.com/](https://www.konacn.com/)).

---

<!-- KONA-MEDIA-SHOWCASE -->
## Live App Preview & Video Demo

[![Watch KONA-09 1:1 Hook Caliper Video Demo](assets/video-demo-poster.png)](https://youtube.com/shorts/hIE6QDQW2oQ)

> **Video Walkthrough**: [Watch on YouTube Shorts (`@KONAHooks`) ↗](https://youtube.com/shorts/hIE6QDQW2oQ) · [Direct MP4 Stream (`konacn.com`) ↗](https://www.konacn.com/assets/shorts2026/kona09-hook-size-caliper.mp4)

| Desktop Web App (`1280×720`) | Mobile Caliper View (`390×844`) |
| :---: | :---: |
| ![Desktop Preview](assets/preview-desktop.png) | <img src="assets/preview-mobile.png" alt="Mobile Preview" width="240" /> |


## What This Repository Solves

Tackle importers, lure builders, and anglers regularly run into two costly sizing traps:
1. **Reversed Numbering Systems**: Japanese hook sizes scale **upward** (`Iseama #1 < #14`), whereas standard Western sizes scale **downward** (`#16 < #1`, followed by `1/0 < 10/0`).
2. **Cross-Brand Wire & Strength Mismatch**: Matching JAFTMA PE Gou line numbers to hook wire gauges, 25%–30% strike drag, welded-eye braid requirements, and 2026–2031 EU/US/Canada/UK/IGFA compliance rules without opening 5 separate spreadsheets.

## Interactive Web App Features (`docs/`)

- **1. Japanese ↔ Western Hook Size Converter**: Full `#1–#14` baseline matrices for Iseama, Chinu, Maruseigo, and Sabiki, plus reverse lookup by measured gape width (`mm`) and Western band lookup.
- **2. 1:1 True-Size Screen Caliper**: ISO/IEC 7810 ID-1 (`85.60 mm`) credit/bank card screen calibrator + live millimeter gape caliper (`4.0 – 20.0 mm`) to compare physical hook samples on screen.
- **3. JAFTMA PE Line & Hook Wire Matcher**: Uses `d ≈ 0.165 × √Gou (mm)` and `1 lb = 0.45359237 kg` with 4-tier hook wire matching and braid welded-eye alerts.
- **4. 2026 Global Compliance Quick-Checker**: Filters `EU 2026/2501` lead-free milestones, US state loon-protection lead rules (NH/ME/NY/WA), Canada & UK barbless mandates, and IGFA rig spacing limits.

## Quickstart: JavaScript / Node.js CLI (`>=18`)

```bash
# Convert Japanese Iseama #8
node ./bin/hook-convert.mjs jp iseama 8

# Reverse match a 10.8 mm measured gape
node ./bin/hook-convert.mjs gape 10.8 chinu --json

# Pair JAFTMA PE #2.0 braid with recommended hook wire
node ./bin/hook-convert.mjs pe 2.0

# Filter EU 2026/2501 & barbless compliance
node ./bin/hook-convert.mjs compliance eu
```

### Programmatic JS Usage

```js
import { convertJapaneseHook, matchByGapeMm, convertPeLine, checkHookCompliance } from "./src/js/index.mjs";

console.log(convertJapaneseHook("chinu", "6"));
console.log(matchByGapeMm(12.3, "iseama"));
console.log(convertPeLine({ gou: 3.0, lineType: "pe" }));
console.log(checkHookCompliance({ region: "igfa" }));
```

## Quickstart: Python (`>=3.9`, Stdlib Only)

```bash
PYTHONPATH=src/python python3 -m kona_hook_baseline jp iseama 8
PYTHONPATH=src/python python3 -m kona_hook_baseline gape 10.8 --json
PYTHONPATH=src/python python3 -m kona_hook_baseline pe --lb 40
PYTHONPATH=src/python python3 -m kona_hook_baseline compliance ca
```

## Included CC BY 4.0 Datasets (`data/`)

| Dataset File | Records & Scope |
| :--- | :--- |
| [`data/japanese_western_hook_size_chart.csv`](./data/japanese_western_hook_size_chart.csv) | Iseama, Chinu, Maruseigo `#1–#14` (mm gape & wire) + Sabiki scale |
| [`data/western_hook_size_tiers.csv`](./data/western_hook_size_tiers.csv) | 5 Western size bands (`#16–10/0`) mapped to lengths, gapes & wire |
| [`data/pe_line_jaftma_gou_chart.csv`](./data/pe_line_jaftma_gou_chart.csv) | 17 JAFTMA Gou rows (`0.2–12.0`) with mm diameter, lb/kg test & hook tier |
| [`data/fishing_hook_steel_wire_and_coating_reference.csv`](./data/fishing_hook_steel_wire_and_coating_reference.csv) | 72A/82B/1080/V-Steel chemistry & tensile refs, `55–62 HRC`, ASTM B850 baking & ASTM B117 boundary |
| [`data/global_fishing_hook_regulations_2026.csv`](./data/global_fishing_hook_regulations_2026.csv) | EU 2026/2501, US (NH/ME/NY/WA), Canada (MB/BC/AB), UK & IGFA rules |
| [`data/hook_baseline.json`](./data/hook_baseline.json) | Consolidated machine-readable JSON bundle |

## Engineering Disclaimer

All millimeter tables, steel tensile intervals, and ASTM B117 coating hour ranges represent **public industry reference baselines**. Hook proportions vary across manufacturers and wire tempers; always confirm 5-point millimeter engineering drawings, UTM unbending targets, and third-party lab inspection tolerances with physical golden samples before OEM production.

## Official KONA Technical References

- [Japanese vs. Western Fishing Hook Size Chart & Millimeter Conversion Guide](https://www.konacn.com/news/fishing-hook-size-chart-japanese-vs-western-millimeter-guide/)
- [KONA Fishing Hook Technical Glossary (`DefinedTermSet`)](https://www.konacn.com/glossary/)
- [KONA 2026 Full 365-Model Catalog & 3D Viewer](https://www.konacn.com/products/)
- [EU REACH Lead-Free Fishing Tackle Regulation (EU 2026/2501) Guide](https://www.konacn.com/news/eu-lead-fishing-tackle-ban-2026-2501-lead-free-jig-hook-oem-guide/)
- [Barbless Fishing Hooks: Catch-and-Release Science & Global Regulations](https://www.konacn.com/news/barbless-fishing-hooks-science-catch-and-release-global-regulations/)
- [High-Carbon Steel Wire Grades (72A / 82B / SAE 1080) Metallurgy Guide](https://www.konacn.com/news/high-carbon-steel-wire-grades-72a-82b-1080-fishing-hooks/)
- [ASTM B850 / ISO 9588 Hydrogen Embrittlement Baking for Plated Hooks](https://www.konacn.com/news/hydrogen-embrittlement-baking-astm-b850-high-carbon-fishing-hooks/)

## License

- **Software (`src/`, `bin/`, `docs/`, `tests/`)**: [MIT License](./LICENSE)
- **Datasets (`data/`)**: [Creative Commons Attribution 4.0 International (CC BY 4.0)](./LICENSE) — Attribute `JiangXi KONA Industrial Co., Ltd. (https://www.konacn.com/)`.

> **KONA Factory Production & Lab Note**: While the reference CSV benchmarks common global wire designations (72A / 82B / SAE 1080) for buyer comparison, JiangXi KONA's current mass production primarily uses **80D / 90C high-carbon steel and marine stainless steel**. Verified 10-SKU in-house `GB/T 228.1-2021` UTM tensile benchmarks are published at [konacn.com/quality-control/#utm-lab-benchmarks](https://www.konacn.com/quality-control/#utm-lab-benchmarks), and KONA's affiliated Gao'an manufacturing base (Jiangxi Mingo Industrial Co., Ltd.) serves as the 1st Lead Drafting Unit of China Light-Industry Fishing Hook Standard **QB/T 2927.1-2025**.
