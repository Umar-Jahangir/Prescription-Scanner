# Prescription-Scanner

## Title:- ML-Based Handwritten Prescription Recognition and Error Detection System

## 📌 Overview
Doctors’ handwritten prescriptions are a major source of medication errors due to illegible handwriting and ambiguous dosage instructions. This project presents an **ML-Based Prescription Error Detection System** that converts handwritten prescriptions into structured digital text and automatically detects unsafe medication dosages.

The system acts as a **clinical decision support tool** to assist pharmacists and patients by flagging potential prescription errors and displaying safe dosage limits and side effects.

---

## 🎯 Objectives
- Convert handwritten doctor prescriptions into readable digital text
- Extract medicine names, dosage, and frequency
- Detect unsafe dosage or frequency using medical knowledge
- Display maximum safe dosage for each medicine
- Alert users in case of potential overdose or unsafe prescription
- Improve medication safety and reduce human error

---

## 🧠 System Architecture (High Level)

1. **Prescription Input**
   - Upload scanned image or photo of handwritten prescription

2. **Handwriting Recognition (OCR + ML)**
   - Pretrained OCR model (CNN-based) converts handwritten text to digital text

3. **Text Processing & Information Extraction**
   - Medicine name
   - Dosage per intake
   - Frequency per day

4. **Dosage Validation Engine**
   - Compares extracted dosage with safe dosage limits
   - Classifies prescription as:
     - Safe
     - Overdose
     - Underdose

5. **User Interface**
   - Displays extracted prescription clearly
   - Clickable medicine details
   - Side effects and safety warnings

---

## 🤖 Machine Learning Components

### 1. Handwriting Recognition
- CNN-based pretrained OCR model
- Trained on large handwritten text datasets (e.g., IAM, MNIST)

### 2. Dosage Safety Classification
- Rule-based + classification logic
- Labels:
  - Safe
  - Over the recommended limit
  - Below the recommended threshold
