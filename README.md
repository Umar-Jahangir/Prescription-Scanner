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

### 3. Future Scope
- Drug–drug interaction detection
- Pediatric and weight-based dosage analysis
- Multi-language prescription support

---

## 📊 Datasets Used

### 1. Medicine Dosage Knowledge Base (Human Medicines Only)
A curated dataset containing:
- Medicine name
- Maximum safe daily dosage
- Maximum frequency per day
- Side effects in case of overdose

Sources:
- DailyMed (NIH) – used as a reference
- WHO Essential Medicines List

> Note: The system is **strictly limited to human medicines**. Veterinary and pediatric dosage calculations are outside the scope of this project.

### 2. Prescription Safety Dataset
- Synthetic dataset generated using standard dosage rules
- Used for validating dosage classification logic

### 3. OCR Training Data
- Pretrained OCR models trained on large handwritten datasets
- No OCR model trained from scratch in this project

---

## ⚠️ Safety & Ethical Disclaimer
This system is designed to **assist** pharmacists and patients by providing dosage verification and alerts.  
It **does not replace professional medical judgment** or licensed healthcare practitioners.

---

## ✅ Key Benefits
- Reduces medication and dosage-related errors
- Enhances patient safety
- Assists pharmacists with real-time alerts
- Improves clarity and efficiency in healthcare workflows
- Suitable for high-volume hospitals and rural clinics

---

## 🚧 Limitations
- OCR accuracy depends on handwriting quality
- Limited to medicines available in the dataset
- Adult human dosage only
- English language prescriptions only

---

## 🛠️ Tech Stack (Indicative)
- **Backend:** Python, Flask/Django
- **ML/OCR:** CNN-based OCR, NLP
- **Frontend:** HTML, CSS, JavaScript (or React)
- **Database:** CSV / SQLite / MySQL

---

## 📈 Future Enhancements
- Drug–drug interaction detection
- Mobile application support
- Confidence scoring for OCR output
- Multi-language prescription recognition
- Integration with hospital management systems

---

## 👨‍⚕️ Project Domain
Healthcare | Medical Safety | Artificial Intelligence | Machine Learning

---

## 📄 License
This project is intended for **academic and research purposes only**.
