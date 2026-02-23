'use client';

import { useEffect, useState } from 'react';
import { PrescriptionUpload } from '@/components/prescription-upload';
import { PrescriptionResults } from '@/components/prescription-results';
import { Button } from '@/components/ui/button';
import type { PrescriptionResult } from '@/lib/prescription-processor';

export default function Home() {
  const [result, setResult] = useState<PrescriptionResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [uploadedImageUrl, setUploadedImageUrl] = useState<string | null>(null);
  const [ocrProvider, setOcrProvider] = useState<'ocr' | 'g-ocr'>('g-ocr');
  const [geminiAvailable, setGeminiAvailable] = useState(true);

  useEffect(() => {
    let isMounted = true;
    fetch('/api/ocr/status')
      .then((res) => res.json())
      .then((data) => {
        if (!isMounted) return;
        const available = Boolean(data?.geminiAvailable);
        setGeminiAvailable(available);
        if (!available && ocrProvider === 'g-ocr') {
          setOcrProvider('ocr');
        }
      })
      .catch(() => {
        if (isMounted) setGeminiAvailable(false);
      });
    return () => {
      isMounted = false;
    };
  }, [ocrProvider]);

  const handleTextExtracted = async (text: string, imageUrl: string) => {
    setIsLoading(true);
    setError(null);
    setUploadedImageUrl(imageUrl || null);

    try {
      const response = await fetch('/api/analyze-prescription', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ text }),
      });

      if (!response.ok) {
        throw new Error('Failed to analyze prescription');
      }

      const data = await response.json();
      setResult(data.result);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
      console.error('Error:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleReset = () => {
    setResult(null);
    setError(null);
    setUploadedImageUrl(null);
  };

  return (
    <main className="min-h-screen bg-gradient-to-br from-teal-50 via-green-50 to-emerald-50">
      <div className="container mx-auto px-4 py-8 md:py-12">
        {/* Header */}
        <div className="flex flex-col gap-4 mb-12">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <label className="text-sm font-semibold text-gray-700">OCR Mode</label>
              <select
                value={ocrProvider}
                onChange={(e) => setOcrProvider(e.target.value as 'ocr' | 'g-ocr')}
                className="border border-gray-300 rounded-md px-3 py-1 text-sm bg-white"
              >
                <option value="ocr">OCR</option>
                <option value="g-ocr" disabled={!geminiAvailable}>
                  G-OCR
                </option>
              </select>
            </div>
            <div />
          </div>
          <div className="text-center">
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-3">
            Scan Prescription
          </h1>
          <p className="text-gray-700 text-lg max-w-2xl mx-auto">
            Upload or scan your prescription to extract text and check for safe dosage limits
          </p>
          </div>
        </div>

        {/* Main Content */}
        <div className="max-w-4xl mx-auto">
          {error && (
            <div className="mb-6 bg-red-100 border-2 border-red-300 rounded-lg p-4 text-red-800">
              <p className="font-semibold">Error: {error}</p>
            </div>
          )}

          {!result ? (
            <PrescriptionUpload
              onTextExtracted={handleTextExtracted}
              isLoading={isLoading}
              ocrProvider={ocrProvider}
            />
          ) : (
            <>
              <PrescriptionResults result={result} imageUrl={uploadedImageUrl || undefined} />
              <div className="mt-8 flex flex-col sm:flex-row gap-4 justify-center">
                <Button
                  onClick={handleReset}
                  variant="outline"
                  className="border-teal-600 text-teal-600 hover:bg-teal-50 font-semibold py-3 px-6 bg-transparent"
                >
                  Scan Another Prescription
                </Button>
                <Button
                  onClick={() => window.print()}
                  className="bg-teal-600 hover:bg-teal-700 text-white font-semibold py-3 px-6"
                >
                  Print Results
                </Button>
              </div>
            </>
          )}
        </div>

        {/* Footer */}
        <div className="mt-12 text-center text-sm text-gray-600 border-t border-gray-300 pt-6">
          <p>
            This tool provides medication safety information for reference only. Always consult your healthcare provider before taking any medication.
          </p>
        </div>
      </div>
    </main>
  );
}
