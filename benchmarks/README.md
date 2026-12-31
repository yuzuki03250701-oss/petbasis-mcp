# PetBasis v1.0 Real-Output Benchmark Dataset

Machine-readable **12-case verified benchmark dataset** contrasting plain-LLM structural failure modes against deterministic outputs generated directly by **PetBasis API / Remote MCP (`v1.0.0`)** across all three pillars:

1. **Pet Nutrition (5 cases)** — MEXT Standard Tables of Food Composition (8th Rev., 2023 Supplement — 2,538 foods) × AAFCO (2016) / FEDIAF (2024) nutrient profiles (including cat retinol-only Vitamin A and `custom_item` supplement/commercial-food blending), BCS 1–9 DER adjustment, `unmeasured_in_mext` separation (`taurine_mg`, `choline_mg`, `chloride_mg`), and calorie-balanced 7-day feeding transitions.
2. **Toxin Exposure, Food & Cat Aroma Safety, Non-Diagnostic Triage (5 cases)** — Dark vs milk chocolate `mg/kg`, xylitol dog vs cat, grapes unpredictable threshold, cat lily & tea-tree oil (`UGT1A6`), linear foreign body (`poison_hotline_applicable: false`), and senior cat non-diagnostic triage.
3. **Japan 47-Prefecture 2,040-Clinic Vet Fee Benchmarks (2 multi-scope cases)** — National vs Tokyo 23 wards / Osaka City / Sapporo City (`n = 9` masked), small-sample prefecture masking (Mie / Tottori), and transparent geo-fallback budget estimation.

## Files

- `mofugurashi-v1-cases.json` — All 12 verified cases, inputs, real deterministic outputs, and plain-LLM structural failure descriptions (MIT licensed).
- `verify-benchmark.mjs` — Zero-dependency Node.js (`>= 18`) integrity and governance validator.

## Quick Verification

```bash
# Offline schema & Tier C / legal governance integrity check (no API key required)
node verify-benchmark.mjs --schema-only

# Optional live API smoke check against https://api.mofugurashi.com/v1
PETBASIS_API_KEY=mfg_live_YOUR_KEY node verify-benchmark.mjs --live
```
