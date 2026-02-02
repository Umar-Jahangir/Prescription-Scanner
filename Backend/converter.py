import os
import pandas as pd
import xml.etree.ElementTree as ET

current_dir = os.getcwd()
data = []
limit = 100 # 🛑 Stops at 100 to save your time and memory
count = 0

print(f"🚀 Running Curtatiled Scan (Limit: {limit} drugs)")

for root, dirs, files in os.walk(current_dir):
    if count >= limit:
        break
    for file in files:
        if file.endswith(".xml") and count < limit:
            try:
                tree = ET.parse(os.path.join(root, file))
                root_xml = tree.getroot()
                ns = {'v3': 'urn:hl7-org:v3'}
                
                name_node = root_xml.find(".//v3:manufacturedProduct/v3:name", ns)
                drug_name = name_node.text if name_node is not None else "Unknown"
                
                dosage_text = ""
                sections = root_xml.findall(".//v3:section", ns)
                for section in sections:
                    title = section.find("v3:title", ns)
                    if title is not None and "DOSAGE" in title.text.upper():
                        dosage_text = "".join(section.itertext())
                
                if drug_name != "Unknown":
                    data.append({"Drug_Name": drug_name, "Dosage": dosage_text})
                    count += 1
                    print(f"✔️ {count}/{limit}: {drug_name}")
            except:
                continue

# This saves the file properly so safety_extractor.py can read it
df = pd.DataFrame(data)
df.to_csv("DailyMed_Processed.csv", index=False)
print(f"\n✅ SUCCESS: Saved {len(df)} drugs to DailyMed_Processed.csv")