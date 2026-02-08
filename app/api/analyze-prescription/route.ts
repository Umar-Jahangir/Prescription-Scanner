import { NextRequest, NextResponse } from 'next/server';
import { analyzePrescription } from '@/lib/prescription-processor';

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
