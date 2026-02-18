import { NextRequest, NextResponse } from 'next/server';
import { analyzePrescription } from '@/lib/prescription-processor';
import { spawn } from 'child_process';
import path from 'path';

type OpenFdaResult = {
  indications_and_usage?: string[] | string;
  purpose?: string[] | string;
  adverse_reactions?: string[] | string;
};

const OPENFDA_BASE = 'https://api.fda.gov/drug/label.json';

const getIndicationText = (result?: OpenFdaResult) => {
  if (!result) return undefined;
  const raw = result.indications_and_usage ?? result.purpose;
  if (!raw) return undefined;
  const text = Array.isArray(raw) ? raw.join(' ') : raw;
  return text.replace(/\s+/g, ' ').trim();
};

const getAdverseText = (result?: OpenFdaResult) => {
  if (!result) return undefined;
  const raw = result.adverse_reactions;
  if (!raw) return undefined;
  const text = Array.isArray(raw) ? raw.join(' ') : raw;
  return text.replace(/\s+/g, ' ').trim();
};

const truncateSentence = (text: string, max = 180) => {
  if (text.length <= max) return text;
  const slice = text.slice(0, max);
  const lastPeriod = slice.lastIndexOf('.');
  if (lastPeriod > 60) return slice.slice(0, lastPeriod + 1);
  return `${slice.trim()}…`;
};

const fetchIndication = async (drugName: string) => {
  const apiKey = process.env.OPENFDA_API_KEY;
  const query = [
    `openfda.generic_name:\"${drugName}\"`,
    `openfda.brand_name:\"${drugName}\"`,
    `openfda.substance_name:\"${drugName}\"`,
  ].join(' OR ');

  const params = new URLSearchParams({
    search: query,
    limit: '1',
  });
  if (apiKey) params.set('api_key', apiKey);

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 5000);

  try {
    const response = await fetch(`${OPENFDA_BASE}?${params.toString()}`, {
      signal: controller.signal,
    });
    if (!response.ok) return undefined;
    const data = await response.json();
    const result = data?.results?.[0] as OpenFdaResult | undefined;
    const indication = getIndicationText(result);
    const adverse = getAdverseText(result);
    return {
      indication: indication ? truncateSentence(indication) : undefined,
      adverseReactions: adverse ? truncateSentence(adverse) : undefined,
    };
  } catch {
    return undefined;
  } finally {
    clearTimeout(timeout);
  }
};

const runMlRisk = async (text: string) => {
  const scriptPath = path.join(process.cwd(), 'Backend', 'ml_risk_classifier.py');
  const payload = JSON.stringify({ text });

  return await new Promise<{ risk: 'safe' | 'warning' | 'danger'; confidence: number } | null>((resolve) => {
    const proc = spawn('python3', [scriptPath], { stdio: ['pipe', 'pipe', 'pipe'] });
    let stdout = '';

    const timeout = setTimeout(() => {
      proc.kill('SIGKILL');
      resolve(null);
    }, 5000);

    proc.stdout.on('data', (data) => {
      stdout += data.toString();
    });
    proc.on('close', () => {
      clearTimeout(timeout);
      try {
        const parsed = JSON.parse(stdout.trim());
        if (parsed?.risk && typeof parsed?.confidence === 'number') {
          resolve(parsed);
          return;
        }
      } catch {}
      resolve(null);
    });

    proc.stdin.write(payload);
    proc.stdin.end();
  });
};

export async function POST(request: NextRequest) {
  try {
    const { text } = await request.json();

    if (!text || typeof text !== 'string' || text.trim().length === 0) {
      return NextResponse.json(
        { error: 'Please provide valid prescription text' },
        { status: 400 }
      );
    }

    const result = analyzePrescription(text);

    if (result.drugs.length > 0) {
      const enrichedDrugs = await Promise.all(
        result.drugs.map(async (drug) => {
          const info = await fetchIndication(drug.name.toLowerCase());
          return {
            ...drug,
            indication: info?.indication || 'Not found',
            adverseReactions: info?.adverseReactions || 'Not found',
          };
        }),
      );
      result.drugs = enrichedDrugs;
    }

    const mlRisk = await runMlRisk(text);
    if (mlRisk) {
      result.mlRisk = mlRisk;
      if (mlRisk.risk !== 'safe') {
        result.alerts.push({
          type: 'ml_risk',
          severity: mlRisk.risk === 'danger' ? 'high' : 'medium',
          message: `ML model flagged this prescription as ${mlRisk.risk} risk (confidence ${Math.round(
            mlRisk.confidence * 100,
          )}%).`,
        });
      }
    }

    if (result.drugs.length === 0) {
      return NextResponse.json(
        {
          message: 'No recognized drugs found in the prescription text. Please ensure the prescription contains valid medication names.',
          result,
        },
        { status: 200 }
      );
    }

    return NextResponse.json({ success: true, result }, { status: 200 });
  } catch (error) {
    console.error('Error analyzing prescription:', error);
    return NextResponse.json(
      { error: 'Failed to analyze prescription' },
      { status: 500 }
    );
  }
}
