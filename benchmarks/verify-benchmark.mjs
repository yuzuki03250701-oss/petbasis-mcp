#!/usr/bin/env node
/**
 * Zero-dependency validator for PetBasis v1 benchmark cases (mofugurashi-v1-cases.json, Node >= 18).
 * Usage:
 *   node verify-benchmark.mjs --schema-only
 *   PETBASIS_API_KEY=mfg_live_... node verify-benchmark.mjs --live
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_PATH = path.join(__dirname, "mofugurashi-v1-cases.json");
const FORBIDDEN_KEYS = [
  "clinic_id",
  "clinic_name",
  "hospital_name",
  "clinic_address",
  "clinic_phone",
  "dosage_mg_per_kg",
  "prescription_dose",
];
const FORBIDDEN_EVALUATIVE = ["最安", "激安", "格安", "お得", "コスパ", "割安", "割高", "適正価格", "おすすめ病院", "名医"];

function assert(cond, msg) {
  if (!cond) {
    console.error("FAIL:", msg);
    process.exit(1);
  }
}

async function main() {
  const rawText = fs.readFileSync(DATA_PATH, "utf8");
  const data = JSON.parse(rawText);

  assert(data.schema_version === "1.0.0", "schema_version must be 1.0.0");
  assert(Array.isArray(data.cases) && data.cases.length >= 10, "cases must have >= 10 items");
  assert(data.case_count === data.cases.length, "case_count must match cases.length");

  for (const key of FORBIDDEN_KEYS) {
    assert(!rawText.includes(`"${key}"`), `Forbidden Tier C key leaked: ${key}`);
  }
  for (const word of FORBIDDEN_EVALUATIVE) {
    assert(!rawText.includes(word), `Forbidden evaluative term found: ${word}`);
  }

  // Spot-check key deterministic invariants
  const c3 = data.cases.find((c) => c.id === "nutrition-03-homemade-dog-typical-aafco");
  assert(c3 && c3.verified_output.ca_p_ratio.value === 0.18, "Case 3 Ca:P ratio must be 0.18");
  assert(c3.verified_output.unmeasured_in_mext_nutrients.includes("taurine_mg"), "taurine_mg must be unmeasured_in_mext");

  const c6 = data.cases.find((c) => c.id === "safety-01-dog-dark-vs-milk-chocolate");
  assert(c6 && c6.verified_output.dark.calculated_dose.value === 48, "Case 6 dark chocolate dose must be 48 mg/kg");
  assert(c6.verified_output.milk.safe_guarantee === false, "Case 6 milk chocolate safe_guarantee must be false");

  const c12 = data.cases.find((c) => c.id === "vet-prices-02-small-sample-mask-and-budget");
  assert(c12 && c12.verified_output.mie_masked_items.every((it) => it.masked === true && it.median_jpy === null), "Case 12 Mie cells must all be masked (median_jpy: null)");

  console.log(`PASS (--schema-only): ${data.cases.length} cases verified, 0 Tier C leaks, 0 evaluative words.`);

  if (process.argv.includes("--live")) {
    const apiKey = process.env.PETBASIS_API_KEY ?? process.env.MOFUGURASHI_API_KEY;
    const apiBase = process.env.PETBASIS_API_BASE ?? process.env.MOFUGURASHI_API_BASE ?? "https://api.mofugurashi.com/v1";
    assert(apiKey, "Set PETBASIS_API_KEY to run --live check");

    const res = await fetch(`${apiBase}/nutrition/energy`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(data.cases[0].input),
    });
    assert(res.ok, `Live API failed with HTTP ${res.status}`);
    const body = await res.json();
    assert(body.result.der_kcal === data.cases[0].verified_output.der_kcal, "Live DER mismatch");
    console.log("PASS (--live): Live API matches benchmark case 1 (DER =", body.result.der_kcal, "kcal).");
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
