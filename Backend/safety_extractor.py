import pandas as pd
import re

print("🛠️ Backend: Running Deep Extraction...")

try:
    df = pd.read_csv("DailyMed_Processed.csv")
    
    def aggressive_extract(text):
        if pd.isna(text): return None
        # Look for 'mg', 'g', 'ml', or just 'capsules/tablets'
        # Pattern 1: Standard mg
        mg_match = re.search(r'(\d{1,4})\s*mg', str(text), re.IGNORECASE)
        if mg_match: return int(mg_match.group(1))
        
        # Pattern 2: Just a standalone number in the dosage section
        num_match = re.search(r'(\d{1,4})', str(text))
        if num_match: return int(num_match.group(1))
        
        return None

    df['Max_Daily_Limit_MG'] = df['Dosage'].apply(aggressive_extract)
    
    # Filter and Save
    safety_db = df.dropna(subset=['Max_Daily_Limit_MG'])
    safety_db.to_csv("DailyMed_Safety_Rules.csv", index=False)
    
    print("-" * 30)
    print(f"✅ Backend Ready: {len(safety_db)} safety rules generated.")
    if len(safety_db) > 0:
        print(f"Sample Drugs Found: {safety_db['Drug_Name'].head(3).tolist()}")
    print("-" * 30)

except Exception as e:
    print(f"❌ Error: {e}")