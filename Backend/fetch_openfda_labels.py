#!/usr/bin/env python3
import csv
import json
import os
import time
import urllib.parse
import urllib.request


INPUT_PATH = "data/top5k_generic.csv"
OUTPUT_PATH = "data/openfda_labels.jsonl"
OPENFDA_BASE = "https://api.fda.gov/drug/label.json"


def build_query(drug_name: str):
    quoted = drug_name.replace('"', '\\"')
    parts = [
        f'openfda.generic_name:"{quoted}"',
        f'openfda.brand_name:"{quoted}"',
        f'openfda.substance_name:"{quoted}"',
    ]
    return " OR ".join(parts)


def normalize_text(value):
    if not value:
        return None
    if isinstance(value, list):
        value = " ".join(value)
    return " ".join(str(value).split())


def load_existing():
    seen = set()
    if not os.path.exists(OUTPUT_PATH):
        return seen
    with open(OUTPUT_PATH, "r") as f:
        for line in f:
            try:
                data = json.loads(line)
                name = data.get("drug")
                if name:
                    seen.add(name)
            except Exception:
                continue
    return seen


def fetch_label(drug_name: str, api_key: str | None):
    params = {
        "search": build_query(drug_name),
        "limit": "1",
    }
    if api_key:
        params["api_key"] = api_key
    url = f"{OPENFDA_BASE}?{urllib.parse.urlencode(params)}"

    req = urllib.request.Request(url, headers={"User-Agent": "Prescription-Scanner/1.0"})
    with urllib.request.urlopen(req, timeout=10) as response:
        payload = json.loads(response.read().decode("utf-8"))
        result = (payload.get("results") or [None])[0]
        if not result:
            return None
        return {
            "drug": drug_name,
            "indication": normalize_text(result.get("indications_and_usage") or result.get("purpose")),
            "adverse_reactions": normalize_text(result.get("adverse_reactions")),
        }


def main():
    api_key = os.environ.get("OPENFDA_API_KEY")
    seen = load_existing()
    written = 0

    with open(INPUT_PATH, "r", newline="") as f:
        reader = csv.DictReader(f)
        for row in reader:
            name = (row.get("generic_name") or "").strip()
            if not name or name in seen:
                continue
            try:
                record = fetch_label(name, api_key)
            except Exception:
                record = {"drug": name, "indication": None, "adverse_reactions": None}
            with open(OUTPUT_PATH, "a") as out:
                out.write(json.dumps(record) + "\n")
            written += 1
            if written % 50 == 0:
                print(f"Fetched {written} labels...")
            time.sleep(0.2)

    print(f"Done. Added {written} records to {OUTPUT_PATH}")


if __name__ == "__main__":
    main()
