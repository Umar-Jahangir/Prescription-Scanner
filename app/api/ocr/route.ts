import { NextResponse } from 'next/server';

export const runtime = 'nodejs';

type OcrRequest = {
  imageDataUrl?: string;
};

export async function POST(req: Request) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      { error: 'GEMINI_API_KEY is not set on the server.' },
      { status: 500 },
    );
  }

  let body: OcrRequest;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body.' }, { status: 400 });
  }

  const imageDataUrl = body.imageDataUrl;
  if (!imageDataUrl) {
    return NextResponse.json({ error: 'imageDataUrl is required.' }, { status: 400 });
  }

  const match = imageDataUrl.match(/^data:(.+);base64,(.+)$/);
  if (!match) {
    return NextResponse.json({ error: 'Invalid image data URL.' }, { status: 400 });
  }

  const mimeType = match[1];
  const base64Data = match[2];

  const prompt =
    'Extract all text from this prescription image. Return only the text, preserving line breaks and spacing as best as possible.';

  const payload = {
    contents: [
      {
        parts: [
          { text: prompt },
          {
            inline_data: {
              mime_type: mimeType,
              data: base64Data,
            },
          },
        ],
      },
    ],
    generationConfig: {
      temperature: 0,
    },
  };

  const response = await fetch(
    'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent',
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': apiKey,
      },
      body: JSON.stringify(payload),
    },
  );

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    const message =
      data?.error?.message ||
      data?.error ||
      'Gemini OCR request failed.';
    return NextResponse.json({ error: message }, { status: response.status });
  }

  const text =
    data?.candidates?.[0]?.content?.parts
      ?.map((part: { text?: string }) => part.text || '')
      .join('') || '';

  if (!text.trim()) {
    return NextResponse.json(
      { error: 'No text extracted from the image.' },
      { status: 422 },
    );
  }

  return NextResponse.json({ text });
}
