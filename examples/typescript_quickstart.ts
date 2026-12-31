/**
 * PetBasis REST API v1 TypeScript quickstart (Node >= 18 native fetch).
 * Run: PETBASIS_API_KEY=mfg_test_sandbox_demo_0000000000 npx tsx typescript_quickstart.ts
 */

const API_BASE = process.env.PETBASIS_API_BASE ?? process.env.MOFUGURASHI_API_BASE ?? "https://api.mofugurashi.com/v1";
const API_KEY = process.env.PETBASIS_API_KEY ?? process.env.MOFUGURASHI_API_KEY ?? "mfg_test_sandbox_demo_0000000000";

async function postJson<T>(
  path: string,
  payload: Record<string, unknown>,
  idempotencyKey?: string,
): Promise<T> {
  const headers: Record<string, string> = {
    Authorization: `Bearer ${API_KEY}`,
    "Content-Type": "application/json",
  };
  if (idempotencyKey) {
    headers["Idempotency-Key"] = idempotencyKey;
  }

  const res = await fetch(`${API_BASE}${path}`, {
    method: "POST",
    headers,
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    const body = await res.text();
    throw new Error(`HTTP ${res.status}: ${body}`);
  }
  return (await res.json()) as T;
}

async function main(): Promise<void> {
  // 1. Pet energy calculation with overweight BCS 7/9 reference weight adjustment
  const energy = await postJson<{
    result: {
      reference_weight_kg: number;
      der_kcal: number;
      treat_limit_kcal: { recommended_wsava_aaha_10pct: number; env_jp_20pct: number };
    };
  }>("/nutrition/energy", {
    species: "dog",
    weight_kg: 5.0,
    bcs: 7,
    life_stage: "adult",
    neutered: true,
  });
  console.log("Energy (BCS 7):", energy.result);

  // 2. Cat home & essential-oil safety check
  const safety = await postJson<{
    result: { items: Array<{ query: string; status: string }> };
    caution_flags: Array<{ code: string }>;
  }>("/safety/food-check", {
    species: "cat",
    items: ["ティーツリー", "ユリ", "タマネギ"],
  });
  console.log("Cat safety:", safety.result.items);
  console.log("Caution flags:", safety.caution_flags.map((f) => f.code));

  // 3. Life-event vet budget estimate with transparent geo fallback (Mie -> Kinki / National)
  const budget = await postJson<{
    result: {
      requested_location: string;
      fallback_used: boolean;
      total_estimate_jpy: { p25_sum: number; median_sum: number; p75_sum: number };
    };
  }>("/vet-prices/budget-estimate", {
    species: "dog",
    pref: "三重県",
    scenario: "first_year",
  });
  console.log("Mie first-year budget:", budget.result);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
