import pandas as pd
import re

def medical_backend_check(prescription_text):
    print(f"\n" + "="*50)
    print(f"ANALYZING: {prescription_text}")
    print("="*50)

    # 1. Load the backend database
    try:
        df = pd.read_csv("DailyMed_Safety_Rules.csv")
    except:
        print("❌ Error: Safety database not found.")
        return

    # 2. Simple logic to extract Drug Name and Dosage from text
    # (Simulating what your OCR/Frontend would send to the backend)
    words = prescription_text.split()
    found_drug = None
    found_dose = 0

    # Look for the 'mg' number
    dose_match = re.search(r'(\d+)\s*mg', prescription_text, re.IGNORECASE)
    if dose_match:
        found_dose = int(dose_match.group(1))

    # 3. BACKEND SEARCH LOGIC
    # We check each drug in our CSV to see if it's mentioned in the prescription
    match = None
    for index, row in df.iterrows():
        db_drug_name = str(row['Drug_Name']).upper()
        if db_drug_name in prescription_text.upper():
            match = row
            break

    if match is not None:
        db_name = match['Drug_Name']
        limit = match['Max_Daily_Limit_MG']
        print(f"✅ MATCH FOUND: {db_name}")
        print(f"📊 Safety Limit: {limit}mg | Prescription: {found_dose}mg")

        if found_dose > limit:
            print("⚠️ DANGER: Dosage exceeds safety limit!")
        else:
            print("🟢 SAFE: Dosage is within normal limits.")
    else:
        print("🔍 Searching for drug in database...")
        print("❌ Status: Drug not found in current safety records.")

# --- TEST CASES ---
# Since your current database has "Digestive Care" and "Headache", 
# let's test those to prove the backend logic works!

medical_backend_check("Take Digestive Care 10mg")
medical_backend_check("Patient took Headache medicine 5000mg")
medical_backend_check("Take Ibuprofen 400mg") # This will still fail until you unzip Ibuprofen!