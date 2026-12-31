"""PetBasis REST API v1 Python quickstart (zero external dependencies)."""

from __future__ import annotations

import json
import os
import urllib.request

API_BASE = os.environ.get("PETBASIS_API_BASE") or os.environ.get("MOFUGURASHI_API_BASE", "https://api.mofugurashi.com/v1")
API_KEY = os.environ.get("PETBASIS_API_KEY") or os.environ.get("MOFUGURASHI_API_KEY", "mfg_test_sandbox_demo_0000000000")


def post_json(path: str, payload: dict, idempotency_key: str | None = None) -> dict:
    headers = {
        "Authorization": f"Bearer {API_KEY}",
        "Content-Type": "application/json",
    }
    if idempotency_key:
        headers["Idempotency-Key"] = idempotency_key
    req = urllib.request.Request(
        f"{API_BASE}{path}",
        data=json.dumps(payload).encode("utf-8"),
        headers=headers,
        method="POST",
    )
    with urllib.request.urlopen(req, timeout=15) as resp:
        return json.loads(resp.read().decode("utf-8"))


def main() -> None:
    # 1. Analyze a typical Japanese homemade dog meal (MEXT 8th rev2023 x AAFCO 2016)
    recipe = post_json(
        "/nutrition/recipe-analyze",
        {
            "species": "dog",
            "life_stage": "adult_maintenance",
            "standard": "aafco_2016",
            "der_kcal": 374.5,
            "ingredients": [
                {"food_code": "11220", "grams": 120},
                {"food_code": "02046", "grams": 80},
                {"food_code": "06264", "grams": 40},
                {"food_code": "06213", "grams": 30},
                {"food_code": "01088", "grams": 60},
            ],
            "format": "both",
        },
        idempotency_key="py-quickstart-recipe-001",
    )
    print("Recipe energy (kcal):", recipe["result"]["totals"]["total_energy_kcal"])
    print("Ca:P ratio:", recipe["result"]["ratios"]["ca_p_ratio"])
    print("Deficient count:", recipe["result"]["summary"]["deficient_count"])
    print("Unmeasured in MEXT:", recipe["result"]["summary"]["unmeasured_in_mext_nutrients"])

    # 2. Check dark chocolate exposure for a 3.5 kg dog
    toxin = post_json(
        "/safety/toxin-check",
        {
            "species": "dog",
            "weight_kg": 3.5,
            "substance_id": "chocolate-caffeine",
            "subtype": "dark_chocolate",
            "amount_g_or_ml": 30,
            "hours_since_ingestion": 1,
        },
    )
    print("Toxin dose:", toxin["result"]["calculated_dose"])
    print("Risk band:", toxin["result"]["risk_band"], "safe_guarantee:", toxin["result"]["safe_guarantee"])

    # 3. Lookup Japan vet fee benchmark (Tokyo 23 wards)
    prices = post_json(
        "/vet-prices/lookup",
        {
            "scope": "area",
            "location": "東京23区",
            "items": ["初診料", "犬 避妊手術（最小の体重区分）"],
        },
    )
    for item in prices["result"]["items"]:
        print(f"{item['item']}: median={item['median_jpy']} JPY (n={item['sample_size_n']})")


if __name__ == "__main__":
    main()
