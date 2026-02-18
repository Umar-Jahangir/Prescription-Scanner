#!/usr/bin/env python3
import csv
import json
import random


TOP5K_PATH = "data/top5k_generic.csv"
LABELS_PATH = "data/openfda_labels.jsonl"
OUTPUT_PATH = "data/ml_training.jsonl"


SAFE_TEMPLATES = [
    "{drug} {dose}mg once daily",
    "Take {drug} {dose}mg twice daily for {duration} days",
    "{drug} {dose}mg every 12 hours",
]

WARN_TEMPLATES = [
    "{drug} {dose}mg every 6 hours",
    "Take {drug} {dose}mg three times daily",
    "{drug} {dose}mg q6h",
]

DANGER_TEMPLATES = [
    "{drug} {dose}mg every 4 hours",
    "Take {drug} {dose}mg every 2 hours",
    "Take 10 tablets of {drug} every 4 hours",
]


def load_top5k():
    drugs = []
    with open(TOP5K_PATH, "r", newline="") as f:
        reader = csv.DictReader(f)
        for row in reader:
            name = (row.get("generic_name") or "").strip()
            if name:
                drugs.append(name)
    return drugs


def load_labels():
    labels = {}
    with open(LABELS_PATH, "r") as f:
        for line in f:
            try:
                data = json.loads(line)
                name = data.get("drug")
                if name:
                    labels[name] = data
            except Exception:
                continue
    return labels


def build_samples(drugs, labels):
    samples = []
    for drug in drugs:
        info = labels.get(drug, {})
        indication = info.get("indication") or ""
        adverse = info.get("adverse_reactions") or ""

        safe_dose = random.choice([50, 100, 200, 400])
        warn_dose = random.choice([600, 800, 1000])
        danger_dose = random.choice([1200, 1500, 2000])

        duration = random.choice([5, 7, 10, 14])

        for template in SAFE_TEMPLATES:
            text = template.format(drug=drug, dose=safe_dose, duration=duration)
            samples.append({"text": f"{text}. {indication} {adverse}".strip(), "label": "safe"})
        for template in WARN_TEMPLATES:
            text = template.format(drug=drug, dose=warn_dose, duration=duration)
            samples.append({"text": f"{text}. {indication} {adverse}".strip(), "label": "warning"})
        for template in DANGER_TEMPLATES:
            text = template.format(drug=drug, dose=danger_dose, duration=duration)
            samples.append({"text": f"{text}. {indication} {adverse}".strip(), "label": "danger"})

    return samples


def main():
    drugs = load_top5k()
    labels = load_labels()
    samples = build_samples(drugs, labels)

    with open(OUTPUT_PATH, "w") as f:
        for s in samples:
            f.write(json.dumps(s) + "\n")

    print(f"Wrote {len(samples)} samples to {OUTPUT_PATH}")


if __name__ == "__main__":
    main()
