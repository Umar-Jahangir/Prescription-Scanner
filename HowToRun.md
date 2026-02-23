# Prescription Scanner - How to Run

A comprehensive Next.js application for scanning prescriptions, extracting medication information, and checking medication safety against dosage limits.

## Prerequisites

Before running this project, ensure you have the following installed:
- **Node.js** (v18 or higher)
- **npm** or **yarn** package manager
- A modern web browser (Chrome, Firefox, Safari, or Edge)

## Installation Steps

### 1. Clone or Extract the Project

If you have the project files:
```bash
cd prescription-scanner
```

Or if you downloaded as ZIP:
```bash
unzip prescription-scanner.zip
cd prescription-scanner
```

### 2. Install Dependencies

Install all required npm packages:
```bash
npm install
```

Or if using yarn:
```bash
yarn install
```

### 3. Verify File Structure

Ensure the following key files exist in your project:
```
prescription-scanner/
├── app/
│   ├── page.tsx                    # Main page
│   ├── layout.tsx                  # Root layout
│   └── api/
│       └── analyze-prescription/
│           └── route.ts            # API endpoint
├── components/
│   ├── prescription-upload.tsx      # Upload interface
│   ├── prescription-results.tsx     # Results display
│   ├── prescription-history.tsx     # History management
│   └── ui/                          # shadcn UI components
├── lib/
│   └── prescription-processor.ts    # Core logic
├── public/
│   └── safety-rules.csv             # Medication safety database
└── package.json
```

## Running the Development Server

### Start the Development Server

```bash
npm run dev
```

Or with yarn:
```bash
yarn dev
```

The server will start and display:
```
▲ Next.js X.X.X
- Local:        http://localhost:3000
- Environments: .env.local
```

### Access the Application

1. Open your browser
2. Navigate to `http://localhost:3000`
3. You should see the "Scan Prescription" interface

## Using the Application

### Step 1: Upload a Prescription

- Click **"Upload Image"** to select an image file from your device
- Or click **"Take Photo"** to use your device camera

Supported formats: JPEG, PNG, JPG, WebP

### Step 2: Review Extracted Text

- The application will attempt to extract text from the prescription image
- Review and edit the extracted medication text if needed
- The text box is editable for corrections

### Step 3: Analyze for Safety

- Click **"Check Safety"** to analyze the prescription
- The system will:
  - Extract drug names and dosages
  - Match against the safety database
  - Check for overdose risks
  - Generate safety recommendations

### Step 4: Review Results

The results display shows:
- **Drug Cards**: Each medication with extracted dosage
- **Safety Status**: Green (safe), Yellow (warning), or Red (danger)
- **Maximum Safe Dosage**: Daily limit from the database
- **Risk Assessment**: Detailed safety analysis

### Step 5: Next Steps

- **Scan Another**: Click to upload another prescription
- **Print Results**: Generate a printable report to share with your healthcare provider
- **View History**: Previous prescriptions are saved in your browser

## Building for Production

### Create a Production Build

```bash
npm run build
```

This creates an optimized production build in the `.next` directory.

### Start Production Server

```bash
npm run start
```

The application will run on `http://localhost:3000` in production mode.

## Environment Variables

For OCR with Gemini, add the following to `.env.local`:
```
GEMINI_API_KEY=your_key_here
```

Notes:
- The key is server-side only (do not expose it in client code).
- OCR requests are sent from the Next.js API route to Gemini.

For local ML risk scoring:
- Ensure `python3` is available on your system.
- The model runs from `Backend/ml_risk_classifier.py` and requires no extra Python packages.
- To train on the top 5k most common drugs:
  1. Build top 5k list from the CMS dataset:
     ```
     python3 Backend/build_top5k.py
     ```
  2. Fetch OpenFDA labels for those drugs (takes time):
     ```
     OPENFDA_API_KEY=your_key_here python3 Backend/fetch_openfda_labels.py
     ```
  3. Build ML training data:
     ```
     python3 Backend/build_ml_training_data.py
     ```
  4. The classifier will automatically use `data/ml_training.jsonl` if present.

For OpenFDA (optional), add:
```
OPENFDA_API_KEY=your_key_here
```

To add features requiring API keys (e.g., external OCR services), create a `.env.local` file:
```
# Example for future integrations
NEXT_PUBLIC_OCR_API_KEY=your_key_here
```

## Troubleshooting

### Issue: Port 3000 Already in Use

**Solution**: Run on a different port:
```bash
npm run dev -- -p 3001
```

### Issue: Dependencies Installation Fails

**Solution**: Clear npm cache and reinstall:
```bash
npm cache clean --force
rm -rf node_modules package-lock.json
npm install
```

### Issue: Image Upload Not Working

**Solution**:
1. Check browser console (F12) for errors
2. Ensure image file is not corrupted
3. Try a smaller image file
4. Clear browser cache and reload

### Issue: Text Extraction Inaccurate

**Solution**:
- Take a clearer photo with better lighting
- Ensure the entire prescription is visible
- Manually edit the extracted text in the text box
- Check that text is readable (not blurry or obscured)

## Performance Tips

1. **First Load**: May take a few seconds as Next.js optimizes assets
2. **Image Upload**: Compress large images before uploading for faster processing
3. **Browser Cache**: Clear cache if experiencing stale content issues

## Browser Compatibility

- Chrome/Edge: Full support
- Firefox: Full support
- Safari: Full support
- Mobile Browsers: Full support (iOS Safari, Chrome Mobile, Firefox Mobile)

## Important Medical Disclaimer

⚠️ **This tool is for informational purposes only:**
- Always consult with your healthcare provider before taking any medication
- Results are reference information, not medical advice
- Do not rely solely on this tool for medication safety decisions
- In case of medical emergency, call emergency services immediately

## Project Structure Details

### Key Components

- **prescription-upload.tsx**: Handles image upload and text extraction
- **prescription-results.tsx**: Displays analyzed prescription data with safety warnings
- **prescription-history.tsx**: Manages stored prescription history
- **prescription-processor.ts**: Core logic for drug parsing and safety checking

### API Endpoint

**POST** `/api/analyze-prescription`

Request body:
```json
{
  "text": "Ibuprofen 400mg twice daily"
}
```

Response:
```json
{
  "success": true,
  "result": {
    "drugs": [...],
    "safetyStatus": "safe|warning|danger",
    "message": "...",
    "timestamp": "2026-02-08T..."
  }
}
```

## Development Commands

```bash
# Development server
npm run dev

# Build for production
npm run build

# Start production server
npm run start

# Run linter (if configured)
npm run lint

# Format code (if configured)
npm run format
```

## Getting Help

1. Check the browser console (F12 → Console tab) for error messages
2. Verify all files are present in the project directory
3. Ensure Node.js version is 18 or higher: `node --version`
4. Try clearing browser cache: Ctrl+Shift+Delete (Windows/Linux) or Cmd+Shift+Delete (Mac)

## Next Steps

To enhance this application:
1. Integrate a professional OCR service (Google Vision, AWS Textract, or Azure)
2. Add user authentication for prescription history
3. Connect to a database for persistent storage
4. Add medication interaction warnings
5. Implement insurance verification
6. Add prescription refill tracking

## License

This project is created with v0 and follows standard open-source practices.

---

**Last Updated**: February 2026
**Version**: 1.0


If above one doesnt work use this:
npm install -g pnpm
pnpm install
pnpm dev
