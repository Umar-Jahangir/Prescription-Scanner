import safetyRules from '@/public/safety-rules.csv';

export interface Drug {
  name: string;
  dosage: number;
  unit: string;
  frequency?: string;
  indication?: string;
  duration?: string;
  maxDailyLimit: number;
  isSafe: boolean;
  riskLevel: 'safe' | 'warning' | 'danger';
  message: string;
}

export interface PrescriptionResult {
  extractedText: string;
  drugs: Drug[];
  overallRisk: 'safe' | 'warning' | 'danger';
  timestamp: Date;
}

// Parse CSV data from safety rules
export async function loadSafetyDatabase(): Promise<Record<string, number>> {
  const database: Record<string, number> = {};
  
  // Manually include the safety rules data
  const rules = [
    { name: 'Digestive Care', limit: 12.0 },
    { name: 'Headache', limit: 12.0 },
    { name: 'Headache-Migraine', limit: 12.0 },
    { name: 'Prostate', limit: 6.0 },
    { name: 'Ibuprofen', limit: 3200.0 },
    { name: 'Acetaminophen', limit: 4000.0 },
    { name: 'Amoxicillin', limit: 2000.0 },
    { name: 'Lisinopril', limit: 40.0 },
    { name: 'Metformin', limit: 2550.0 },
    { name: 'Aspirin', limit: 4000.0 },
    { name: 'Dextrose', limit: 0.0 },
    { name: 'ORS', limit: 0.0 },
  ];

  rules.forEach(rule => {
    database[rule.name.toLowerCase()] = rule.limit;
  });

  return database;
}

// Extract drug information from text using regex patterns
export function extractDrugsFromText(text: string): Drug[] {
  const safetyDatabase = {
    'digestive care': 12.0,
    'headache': 12.0,
    'headache-migraine': 12.0,
    'prostate': 6.0,
    'ibuprofen': 3200.0,
    'acetaminophen': 4000.0,
    'amoxicillin': 2000.0,
    'lisinopril': 40.0,
    'metformin': 2550.0,
    'aspirin': 4000.0,
    'dextrose': 0.0,
    'ors': 0.0,
  };

  const drugs: Drug[] = [];
  const textLower = text.toLowerCase();

  // Pattern to find dosages: number + unit (mg, g, ml, drops, tablets, etc.)
  const dosagePattern = /(\d+(?:\.\d+)?)\s*(mg|g|ml|drops?|tablets?|capsules?|pills?)/gi;
  const dosageMatches = Array.from(text.matchAll(dosagePattern));

  const frequency = extractFrequency(textLower);
  const duration = extractDuration(textLower);

  // Pattern to find drug names in the database
  Object.entries(safetyDatabase).forEach(([drugName, maxLimit]) => {
    if (textLower.includes(drugName)) {
      let dosageValue = 0;
      let unit = 'mg';

      // Try to find a dosage associated with this drug
      if (dosageMatches.length > 0) {
        const match = dosageMatches[0];
        dosageValue = parseFloat(match[1]);
        unit = match[2].toLowerCase();
      }

      // Normalize units to mg
      const mgValue = normalizeDosageToMg(dosageValue, unit);

      const isSafe = mgValue <= maxLimit;
      let riskLevel: 'safe' | 'warning' | 'danger' = 'safe';
      let message = 'Dosage is within safe limits.';

      if (mgValue > maxLimit * 1.5) {
        riskLevel = 'danger';
        message = `DANGER: Dosage (${mgValue}mg) significantly exceeds safe limit (${maxLimit}mg).`;
      } else if (mgValue > maxLimit) {
        riskLevel = 'warning';
        message = `WARNING: Dosage (${mgValue}mg) exceeds recommended limit (${maxLimit}mg).`;
      }

      drugs.push({
        name: drugName.charAt(0).toUpperCase() + drugName.slice(1),
        dosage: dosageValue,
        unit,
        frequency: frequency || undefined,
        duration: duration || undefined,
        maxDailyLimit: maxLimit,
        isSafe,
        riskLevel,
        message,
      });
    }
  });

  return drugs;
}

function extractFrequency(text: string): string | null {
  const patterns = [
    { regex: /\bstat\b/i, label: 'stat' },
    { regex: /\bonce daily\b/i, label: 'once daily' },
    { regex: /\btwice daily\b/i, label: 'twice daily' },
    { regex: /\bthrice daily\b/i, label: 'three times daily' },
    { regex: /\bevery\s+\d+\s+hours?\b/i, label: undefined },
    { regex: /\bq\d+h\b/i, label: undefined },
    { regex: /\bbid\b/i, label: 'twice daily' },
    { regex: /\btid\b/i, label: 'three times daily' },
    { regex: /\bqid\b/i, label: 'four times daily' },
    { regex: /\bhs\b/i, label: 'at bedtime' },
    { regex: /\bqhs\b/i, label: 'at bedtime' },
  ];

  for (const { regex, label } of patterns) {
    const match = text.match(regex);
    if (match) return label ?? match[0];
  }
  return null;
}

function extractDuration(text: string): string | null {
  const patterns = [
    /for\s+(\d+)\s+(day|days|week|weeks|month|months)\b/i,
    /x\s*(\d+)\s*(day|days|week|weeks|month|months)\b/i,
    /(\d+)\s*(day|days|week|weeks|month|months)\b/i,
  ];

  for (const regex of patterns) {
    const match = text.match(regex);
    if (match) {
      const value = match[1];
      const unit = match[2];
      return `${value} ${unit}`;
    }
  }
  return null;
}

// Normalize different units to mg
function normalizeDosageToMg(value: number, unit: string): number {
  const unitLower = unit.toLowerCase();

  if (unitLower.includes('mg')) return value;
  if (unitLower.includes('g')) return value * 1000;
  if (unitLower.includes('drop')) return value * 0.05; // Approximate: 1 drop ≈ 0.05mg
  if (unitLower.includes('tablet') || unitLower.includes('pill') || unitLower.includes('capsule')) {
    // Assume standard tablet = 500mg
    return value * 500;
  }
  if (unitLower.includes('ml')) return value; // Approximate 1:1

  return value;
}

// Main prescription analysis function
export function analyzePrescription(extractedText: string): PrescriptionResult {
  const drugs = extractDrugsFromText(extractedText);

  // Determine overall risk
  let overallRisk: 'safe' | 'warning' | 'danger' = 'safe';
  if (drugs.some(drug => drug.riskLevel === 'danger')) {
    overallRisk = 'danger';
  } else if (drugs.some(drug => drug.riskLevel === 'warning')) {
    overallRisk = 'warning';
  }

  return {
    extractedText,
    drugs,
    overallRisk,
    timestamp: new Date(),
  };
}
