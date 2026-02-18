import { NextResponse } from 'next/server';
import { writeFile, unlink } from 'fs/promises';
import path from 'path';
import os from 'os';
import { randomUUID } from 'crypto';
import { execFile } from 'child_process';
import { promisify } from 'util';

export const runtime = 'nodejs';

const execFileAsync = promisify(execFile);

type OcrRequest = {
  imageDataUrl?: string;
  provider?: 'ocr' | 'g-ocr';
};

const getExtension = (mimeType: string) => {
  if (mimeType.includes('png')) return 'png';
  if (mimeType.includes('jpeg') || mimeType.includes('jpg')) return 'jpg';
  if (mimeType.includes('webp')) return 'webp';
  return 'img';
};

export async function POST(req: Request) {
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

  const provider = body.provider || 'g-ocr';
  if (provider !== 'ocr' && provider !== 'g-ocr') {
    return NextResponse.json({ error: 'Invalid OCR provider.' }, { status: 400 });
  }
  const match = imageDataUrl.match(/^data:(.+);base64,(.+)$/);
  if (!match) {
    return NextResponse.json({ error: 'Invalid image data URL.' }, { status: 400 });
  }

  const mimeType = match[1];
  const base64Data = match[2];

  if (provider === 'ocr') {
    const buffer = Buffer.from(base64Data, 'base64');
    const ext = getExtension(mimeType);
    const fileName = `ocr-${randomUUID()}.${ext}`;
    const tempPath = path.join(os.tmpdir(), fileName);

    try {
      await writeFile(tempPath, buffer);

      const lang = process.env.TESSERACT_LANG || 'eng';
      const { stdout } = await execFileAsync(
        'tesseract',
        [tempPath, 'stdout', '-l', lang],
        { timeout: 15000 },
      );

      const text = stdout?.toString().trim() || '';
      if (!text) {
        return NextResponse.json(
          { error: 'No text extracted from the image.' },
          { status: 422 },
        );
      }

      return NextResponse.json({ text });
    } catch (error: any) {
      if (error?.code === 'ENOENT') {
        return NextResponse.json(
          { error: 'tesseract binary not found. Install tesseract-ocr on the server.' },
          { status: 500 },
        );
      }
      if (error?.killed) {
        return NextResponse.json(
          { error: 'OCR timed out. Try a smaller image.' },
          { status: 504 },
        );
      }
      return NextResponse.json(
        { error: 'OCR failed. Please try again.' },
        { status: 500 },
      );
    } finally {
      await unlink(tempPath).catch(() => {});
    }
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      { error: 'GEMINI_API_KEY is not set on the server.' },
      { status: 500 },
    );
  }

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
