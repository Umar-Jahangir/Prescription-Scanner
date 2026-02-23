#!/usr/bin/env python3
import csv
import heapq
from collections import defaultdict


INPUT_PATH = "data/MUP_DPR_RY25_P04_V10_DY23_NPIBN.csv"
OUTPUT_PATH = "data/top5k_generic.csv"


def parse_int(value: str):
    try:
        return int(float(value))
    except Exception:
        return None


def main():
    totals = defaultdict(int)
    with open(INPUT_PATH, "r", newline="") as f:
        reader = csv.DictReader(f)
        for row in reader:
            name = (row.get("Gnrc_Name") or "").strip()
            claims = parse_int((row.get("Tot_Clms") or "").replace(",", ""))
            if not name or claims is None:
                continue
            totals[name.lower()] += claims

    top5k = heapq.nlargest(5000, totals.items(), key=lambda x: x[1])
    with open(OUTPUT_PATH, "w", newline="") as f:
        writer = csv.writer(f)
        writer.writerow(["generic_name", "total_claims"])
        for name, total in top5k:
            writer.writerow([name, total])

    print(f"Wrote {len(top5k)} rows to {OUTPUT_PATH}")


if __name__ == "__main__":
    main()
