import os
import zipfile

# This tells the script to look everywhere in the MLCP folder
current_dir = os.getcwd()
found_zip = False

print(f"Scanning for zip files in: {current_dir} and all subfolders...")

for root, dirs, files in os.walk(current_dir):
    for file in files:
        if file.endswith(".zip"):
            found_zip = True
            zip_path = os.path.join(root, file)
            print(f"📦 Unzipping: {file} in {root}...")
            try:
                with zipfile.ZipFile(zip_path, 'r') as zip_ref:
                    # Extract it right where the zip file is sitting
                    zip_ref.extractall(root)
                print(f"   ✅ Done!")
            except Exception as e:
                print(f"   ❌ Error unzipping {file}: {e}")

if not found_zip:
    print("\n⚠️ Still no .zip files found.")
    print("Check if they are in 'Downloads' and move them to C:\_To Shruti\MLCP")
else:
    print("\n✨ All folders unpacked! Now run converter.py.")