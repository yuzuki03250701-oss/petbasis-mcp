# PetBasis — Japan Pet Nutrition, Safety & Vet Fee API / Remote MCP Docs

> [日本語版 README はこちら](./README.ja.md)

Public documentation, Official MCP Registry metadata (`com.mofugurashi/petbasis`), client setup templates, reproducible real-output benchmark dataset, and pet nutrition school workshop materials for **PetBasis's 10-tool Remote MCP & 13-endpoint REST API**.

Built specifically for **Japan's companion-animal ecosystem (dogs & cats)** across three deterministic pillars:

1. **Pet Nutrition, Homemade Diet & Commercial Food DM Analysis**: Original processing of Japan's Ministry of Education, Culture, Sports, Science and Technology (**MEXT Standard Tables of Food Composition 8th Revision, 2023 Supplement — 2,538 foods**) plus **12 essential amino acids (1,996 foods)**, **12 standard supplement presets** (eggshell calcium, salmon oil, etc.), and **automatic toxic/contraindicated ingredient cross-checks** (onions, grapes, avocado, etc.) against **AAFCO (2016)** & **FEDIAF (2024)** profiles (DM basis, per 1,000 kcal, Ca:P ratio, Omega-6:3 ratio, feline retinol-only Vitamin A). Unmeasured MEXT nutrients (**taurine, choline, and chloride**) are explicitly flagged as `unmeasured_in_mext` rather than falsely treated as `0`. Also includes **commercial food DM conversion** (`convert_commercial_food_dm`: DM%, NFE carbohydrate %, modified Atwater kcal & AAFCO/FEDIAF comparison), RER/DER with BCS 1–9 reference weight adjustment, and **mixed feeding (dry + wet/fresh) + daily water intake estimates** with 7–14 day transition schedules.
2. **Toxin Exposure, Food & Cat Aroma Safety, Non-Diagnostic Triage**: Structured primary-source safety cards (34 toxin substances, 121 food/plant/essential-oil/household items [155 total], 27 triage red flags) with weight-based `mg/kg` / `g/kg` risk bands (including active-ingredient mg separation & elapsed-time window guidance), delayed-onset warnings, prohibited first-aid guidance, Japan Poison Information Center (中毒110番) contacts, and explicit `source_divergence` / `verification_status` transparency.
3. **Japan 47-Prefecture, 2,040-Clinic Veterinary Fee Benchmark**: Statistical medians and quartiles (p25/p75) across 22 veterinary procedures (national / 8 regions / 47 prefectures / 7 major urban areas) and 4 life-event budget scenarios — based on the primary survey *もふぐらし 全国動物病院 診療料金実態集計* (`https://mofugurashi.com/souba/about.html`). **11 urban prefectures return direct prefecture-level medians, while the remaining 36 prefectures automatically fall back to regional or national statistics** under strict `n < 10` cell masking (879/1,034 prefecture cells masked), zero individual hospital identifiers, zero evaluative adjectives, and zero pet-insurance affiliate links.

> **Enterprise & Browser Capabilities**: Includes a **browser-based Calculation Playground** (`https://console.mofugurashi.com/playground` — try immediately after login with zero MCP setup), **Batch Calculation API** (`POST /v1/batch/calculate`, up to 20 items per request, Business API), and **Calculation Audit Trail** (`calculation_audit`: `calculation_id`, input hash & dataset version).

> **Note**: Proprietary server runtime code, internal matching indexes, and raw clinic survey rosters are **not** included in this public documentation repository.

## Endpoints & Discovery

| Service | URL |
|---|---|
| Remote MCP (Streamable HTTP, stateless) | `https://mcp.mofugurashi.com/mcp` |
| Official MCP Registry ID | `com.mofugurashi/petbasis` |
| MCP Server Card | `https://mcp.mofugurashi.com/.well-known/mcp.json` |
| REST API v1 Base URL | `https://api.mofugurashi.com/v1` |
| Public Catalog Metadata (no auth, 0 unit) | `https://api.mofugurashi.com/v1/meta/catalog` |
| OAuth 2.1 Protected Resource (RFC 9728) | `https://mcp.mofugurashi.com/.well-known/oauth-protected-resource` |
| OAuth 2.1 Authorization Server (RFC 8414) | `https://mcp.mofugurashi.com/.well-known/oauth-authorization-server` |
| Remote MCP Landing Page (JA) | `https://mofugurashi.com/mcp/` |
| Developer API Landing Page (JA) | `https://mofugurashi.com/developers/` |
| Official Partner Program (JA) | `https://mofugurashi.com/developers/partners/` |
| FAQ & Error Codes (JA) | `https://mofugurashi.com/developers/faq/` |
| Developer Console & Billing | `https://console.mofugurashi.com/` |
| Browser Calculation Playground (no MCP setup) | `https://console.mofugurashi.com/playground` |
| OpenAPI 3.1 Specification | `https://mofugurashi.com/openapi.json` |
| `llms.txt` / `llms-full.txt` | `https://mofugurashi.com/llms.txt` / `https://mofugurashi.com/llms-full.txt` |

## 10 Read-Only Remote MCP Tools (`readOnlyHint: true`)

All 10 tools are strictly read-only and deterministic (`readOnlyHint: true`, `destructiveHint: false`, `idempotentHint: true`, `openWorldHint: false`).

| # | Tool Name | Pillar | Units | Summary |
|---:|---|---|---:|---|
| 1 | `get_catalog_metadata` | Common | 0 | Dataset versions (MEXT 2023, AAFCO/FEDIAF, vet-knowledge, vet-prices), supported items & legal boundaries |
| 2 | `calculate_pet_energy` | Nutrition | 1 | RER (`70 * W^0.75`), DER with BCS 1–9 reference weight, **daily water intake estimate**, and 3-source treat limits (WSAVA 10% / MOE 20% / ASPCA 5%) |
| 3 | `search_japanese_foods` | Nutrition | 1 | Search 2,538 MEXT 8th rev2023 Japanese foods by kanji/kana/alias/5-digit code |
| 4 | `analyze_homemade_recipe` | Nutrition | 2 | MEXT 2,538 foods + **12 essential amino acids (1,996 foods)** + **12 supplement presets** + **toxic ingredient auto cross-check**, cat retinol-only check, Ca:P, Omega-6:3, DM & per-1,000 kcal vs AAFCO/FEDIAF (taurine, choline & chloride flagged as `unmeasured_in_mext`) |
| 5 | `calculate_feeding_plan` | Nutrition | 1 | Commercial complete-feed daily/per-meal grams, **mixed feeding (dry + wet/fresh)**, treat deduction, and 7–14 day calorie-balanced transition schedule |
| 6 | `convert_commercial_food_dm` | Nutrition | 1 | Convert commercial pet food guaranteed analysis into **DM%**, **carbohydrate (NFE%)**, **modified Atwater kcal**, and AAFCO/FEDIAF comparison |
| 7 | `check_pet_toxin_exposure` | Safety | 1 | Weight-based `mg/kg` / `g/kg` risk band, delayed-onset window, prohibited first aid, Japan Poison 110 contacts (`safe_guarantee: false`) |
| 8 | `check_pet_food_and_home_safety` | Safety | 1 | 4-tier safety (`safe` / `conditional` / `avoid` / `unknown`) for foods, plants (lilies), and cat essential oils / incense |
| 9 | `get_vet_triage_checklist` | Safety | 1 | General emergency red-flag checklist, prohibited home actions & vet prep list (strictly non-diagnostic) |
| 10 | `lookup_vet_price_benchmark` | Vet Fees | 1 | Japan 47-prefecture / 2,040-clinic fee benchmarks (22 items, 11 urban prefectures direct / 36 prefectures auto-fallback under `n < 10` masking) & 4 life-event budget estimates |

> Plus REST-only endpoints: `GET /v1/usage` (0 unit), `POST /v1/vet-prices/budget-estimate` (1 unit), and **`POST /v1/batch/calculate`** (Business API, up to 20 items per request with `calculation_audit` trail) — **13 REST endpoints total**.

## Quickstart

### 1. 1-Line Remote MCP URL (OAuth 2.1 — Recommended)
Add the following URL to **Claude.ai (Pro / Max / Team)** or **ChatGPT (connector-enabled plans)** (**Settings → Connectors / Custom MCP**), or connect from **Claude Desktop (free plan supported via local config / `mcp-remote`)** / **Cursor / VS Code (`mcp.json`)**:

```text
https://mcp.mofugurashi.com/mcp
```

Sign in via OAuth 2.1 (PKCE S256 & Dynamic Client Registration). Your **Free Trial (60 units / 30 days / max 30 units/day, no credit card, no auto-charge; 90 units via referral link)** activates automatically. Or try calculations directly in your browser at `https://console.mofugurashi.com/playground` right after signing in (no MCP setup required).

### 2. Client Configs & Code Samples (`examples/`)
- [`examples/claude_desktop_config.json`](./examples/claude_desktop_config.json)
- [`examples/cursor_mcp.json`](./examples/cursor_mcp.json)
- [`examples/gemini_settings.json`](./examples/gemini_settings.json)
- [`examples/python_quickstart.py`](./examples/python_quickstart.py)
- [`examples/typescript_quickstart.ts`](./examples/typescript_quickstart.ts)

Use a `mfg_test_` prefix key for zero-cost static sandbox responses in CI/local testing, or generate a `mfg_live_` key at `https://console.mofugurashi.com/`.

## Reproducible Benchmark Dataset & School Workshop

- [`benchmarks/mofugurashi-v1-cases.json`](./benchmarks/mofugurashi-v1-cases.json) — 12 verified real-output cases across nutrition, toxins/cat aroma, and Japan 2,040-clinic vet fees (plus [`benchmarks/README.md`](./benchmarks/README.md) and [`benchmarks/verify-benchmark.mjs`](./benchmarks/verify-benchmark.mjs)).
- [`school-workshop/lesson-plan-ja.md`](./school-workshop/lesson-plan-ja.md) — MIT-licensed 90-minute workshop guide for Japanese pet nutrition & homemade dog food schools.

## Pricing (JPY, tax included — self-serve)

| Plan | Monthly (JPY) | Included Units | Rate Limit | Overage | Scope & Commercial Use |
|---|---:|---|---|---|---|
| **Free Trial** | ¥0 (30 days) | 60 lifetime (30/day) | 15 req/min (max 5 req/s) | Disabled | MCP + REST + Playground evaluation (non-commercial; 90 units via referral) |
| **Hobby MCP** | ¥1,980 | 300 / mo | 5 req/s | Disabled | Remote MCP + browser Playground (`/playground`) (personal, non-commercial) |
| **Pro MCP** | ¥4,980 | 1,500 / mo | 5 req/s | Disabled | **Remote MCP + personal/internal REST API** (individual commercial OK: instructors, nutritionists, writers; public third-party apps/D2C/SaaS, batch API & overage require Business API) |
| **Business Starter** | ¥14,800 | 5,000 / mo | 5 req/s | ¥3.0 / unit (default cap 0) | REST API + MCP + **Batch API (up to 20)** + `calculation_audit` (commercial app/D2C) |
| **Business Growth** | ¥39,800 | 20,000 / mo | 15 req/s | ¥2.0 / unit (default cap 0) | REST API + MCP + **Batch API (up to 20)** + `calculation_audit` (commercial app/media) |
| **Business Scale / Campus** | ¥79,800+ | 60,000 / mo | 30 req/s | ¥1.5 / unit (default cap 0) | REST API + MCP + **Batch API (up to 20)** + `calculation_audit` (high volume / campus) |

## Official Partner Program

Pet nutrition instructors, homemade dog food schools, groomers, creators, and developers can join the **PetBasis Official Partner Program** (free application, subject to review):

- **Recurring Commission**: **25% standard** (**30% early bird** for the first 20 approved partners) of the monthly base fee (excluding tax) for **12 months** per referred paid subscription (90-day attribution window, 30-day lock, minimum payout ¥5,000, ¥0 bank transfer fee, no invoice submission required).
- **Referred User Bonus**: Users who sign up via a partner referral link automatically receive **+30 bonus units (60 → 90 free trial units)** (valid 90 days, no credit card required).
- **Details & Application**: `https://mofugurashi.com/developers/partners/` (general users can also earn +30 bonus units per referral without applying).

## Legal & Safety Boundaries

- **Non-Diagnostic (Japan Veterinarians Act Art. 17)**: Never performs medical diagnosis, prescription, therapeutic drug dosing, or disease-specific therapeutic diet formulation (`is_medical_diagnosis: false`).
- **MEXT `null` vs `0` & Feline Retinol Integrity**: Covers MEXT 8th rev2023 major nutrients plus 12 essential amino acids (1,996 foods). Nutrients not listed in MEXT (**taurine, choline, and chloride**) are explicitly classified as `unmeasured_in_mext` and never conflated with `0` deficiency. For cats, vitamin A is evaluated on preformed retinol alone (excluding plant β-carotene).
- **Vet Fee Statistical Governance**: Strictly masks all cells with `n < 10` (`median_jpy: null`), excludes all individual clinic identifiers, and prohibits evaluative words or pet insurance recommendations.

## License & Attribution

Documentation, examples, benchmark JSON, and school workshop materials in this repository are licensed under the [MIT License](./LICENSE).

Operated by Stellica Inc. (もふぐらし運営事務局 / `mofugurashi.com`).
