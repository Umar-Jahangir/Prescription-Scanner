#!/usr/bin/env python3
import json
import math
import os
import sys


DEFAULT_TRAINING_DATA = [
    ("ibuprofen 400mg every 6 hours", "safe"),
    ("acetaminophen 500mg every 6 hours", "safe"),
    ("aspirin 81mg once daily", "safe"),
    ("metformin 500mg twice daily", "safe"),
    ("amoxicillin 500mg three times daily for 7 days", "safe"),
    ("ibuprofen 800mg every 4 hours", "warning"),
    ("acetaminophen 1000mg every 4 hours", "warning"),
    ("aspirin 325mg every 4 hours", "warning"),
    ("ibuprofen 1200mg every 4 hours", "danger"),
    ("acetaminophen 1500mg every 4 hours", "danger"),
    ("take 10 tablets every 4 hours", "danger"),
    ("dose 2 tablets q2h", "danger"),
    ("no dosage mentioned", "warning"),
    ("unknown frequency", "warning"),
]


def tokenize(text: str):
    return [t for t in "".join(ch.lower() if ch.isalnum() else " " for ch in text).split() if t]


class NaiveBayesClassifier:
    def __init__(self):
        self.class_counts = {}
        self.word_counts = {}
        self.total_words = {}
        self.vocab = set()

    def train(self, samples):
        for text, label in samples:
            self.class_counts[label] = self.class_counts.get(label, 0) + 1
            words = tokenize(text)
            if label not in self.word_counts:
                self.word_counts[label] = {}
                self.total_words[label] = 0
            for w in words:
                self.vocab.add(w)
                self.word_counts[label][w] = self.word_counts[label].get(w, 0) + 1
                self.total_words[label] += 1

    def predict(self, text):
        words = tokenize(text)
        vocab_size = max(len(self.vocab), 1)
        best_label = None
        best_score = None
        scores = {}

        for label in self.class_counts:
            log_prob = math.log(self.class_counts[label] / sum(self.class_counts.values()))
            for w in words:
                count = self.word_counts[label].get(w, 0)
                log_prob += math.log((count + 1) / (self.total_words[label] + vocab_size))
            scores[label] = log_prob
            if best_score is None or log_prob > best_score:
                best_score = log_prob
                best_label = label

        # Convert to pseudo-confidence using softmax
        max_log = max(scores.values())
        exps = {k: math.exp(v - max_log) for k, v in scores.items()}
        total = sum(exps.values())
        confidence = exps[best_label] / total if total > 0 else 0.33
        return best_label, confidence


def load_training_data():
    training_path = os.environ.get("ML_TRAINING_DATA", "data/ml_training.jsonl")
    if not os.path.exists(training_path):
        return DEFAULT_TRAINING_DATA

    data = []
    with open(training_path, "r") as f:
        for line in f:
            try:
                row = json.loads(line)
                text = row.get("text")
                label = row.get("label")
                if text and label:
                    data.append((text, label))
            except Exception:
                continue
    return data if data else DEFAULT_TRAINING_DATA


def main():
    try:
        payload = json.load(sys.stdin)
    except Exception:
        print(json.dumps({"error": "Invalid JSON input"}))
        return

    text = payload.get("text", "")
    if not isinstance(text, str) or not text.strip():
        print(json.dumps({"error": "Missing text input"}))
        return

    model = NaiveBayesClassifier()
    model.train(load_training_data())
    label, confidence = model.predict(text)

    print(json.dumps({
        "risk": label,
        "confidence": round(confidence, 3),
    }))


if __name__ == "__main__":
    main()
