import { NextRequest, NextResponse } from 'next/server';
import { analyzePrescription } from '@/lib/prescription-processor';

type OpenFdaResult = {
  indications_and_usage?: string[] | string;
  purpose?: string[] | string;
};

const OPENFDA_BASE = 'https://api.fda.gov/drug/label.json';

const getIndicationText = (result?: OpenFdaResult) => {
  if (!result) return undefined;
  const raw = result.indications_and_usage ?? result.purpose;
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
    const text = getIndicationText(result);
    return text ? truncateSentence(text) : undefined;
  } catch {
    return undefined;
  } finally {
    clearTimeout(timeout);
  }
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
          const indication = await fetchIndication(drug.name.toLowerCase());
          return {
            ...drug,
            indication: indication || 'Not found',
          };
        }),
      );
      result.drugs = enrichedDrugs;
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
