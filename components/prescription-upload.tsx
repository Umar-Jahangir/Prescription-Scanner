'use client';

import { useState, useRef, ChangeEvent } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { AlertCircle } from 'lucide-react';

interface PrescriptionUploadProps {
  onTextExtracted: (text: string, imageUrl: string) => void;
  isLoading?: boolean;
  ocrProvider: 'ocr' | 'g-ocr';
}

export function PrescriptionUpload({ onTextExtracted, isLoading = false, ocrProvider }: PrescriptionUploadProps) {
  const [uploadedImage, setUploadedImage] = useState<string | null>(null);
  const [extractedText, setExtractedText] = useState<string>('');
  const [isOcrLoading, setIsOcrLoading] = useState(false);
  const [ocrError, setOcrError] = useState<string | null>(null);
  const [showTextInput, setShowTextInput] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const runOcr = async (imageUrl: string) => {
    setIsOcrLoading(true);
    setOcrError(null);
    setExtractedText('');

    try {
      const response = await fetch('/api/ocr', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ imageDataUrl: imageUrl, provider: ocrProvider }),
      });

      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(data?.error || 'Failed to extract text.');
      }

      setExtractedText(data?.text || '');
    } catch (error) {
      setOcrError(error instanceof Error ? error.message : 'Failed to extract text.');
    } finally {
      setIsOcrLoading(false);
    }
  };

  const handleFileUpload = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const imageUrl = reader.result as string;
        setUploadedImage(imageUrl);
        runOcr(imageUrl);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleTakePhoto = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        // Show camera interface
        document.getElementById('camera-container')?.classList.remove('hidden');
      }
    } catch (error) {
      console.error('Camera access denied:', error);
      alert('Unable to access camera. Please upload an image instead.');
    }
  };

  const handleCapturePhoto = () => {
    if (canvasRef.current && videoRef.current) {
      const context = canvasRef.current.getContext('2d');
      if (context) {
        context.drawImage(videoRef.current, 0, 0);
        const imageUrl = canvasRef.current.toDataURL('image/jpeg');
        setUploadedImage(imageUrl);
        runOcr(imageUrl);
        // Stop camera
        const stream = videoRef.current.srcObject as MediaStream;
        stream?.getTracks().forEach(track => track.stop());
        document.getElementById('camera-container')?.classList.add('hidden');
      }
    }
  };

  const handleManualText = () => {
    if (extractedText.trim()) {
      onTextExtracted(extractedText, uploadedImage || '');
    }
  };

  return (
    <div className="w-full space-y-6">
      <Card className="bg-white border-teal-200 p-8 md:p-12">
        {/* Upload Icon */}
        <div className="flex justify-center mb-6">
          <div className="w-24 h-24 bg-teal-100 rounded-full flex items-center justify-center">
            <svg
              className="w-12 h-12 text-teal-600"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
              />
            </svg>
          </div>
        </div>

        {/* Title */}
        <h2 className="text-2xl font-semibold text-center text-gray-900 mb-3">
          {uploadedImage ? 'Prescription Captured' : 'Upload Your Prescription'}
        </h2>

        {/* Subtitle */}
        <p className="text-center text-gray-600 mb-8">
          {uploadedImage ? 'Review or modify the extracted text below' : 'Take a photo or upload an image of your prescription'}
        </p>

        {/* Action Buttons */}
        {!uploadedImage && (
          <div className="flex flex-col sm:flex-row gap-4 justify-center mb-8">
            <label>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileUpload}
                className="hidden"
                disabled={isLoading || isOcrLoading}
              />
              <div className="bg-teal-600 hover:bg-teal-700 text-white font-medium py-3 px-6 rounded-lg cursor-pointer transition-colors flex items-center justify-center gap-2 disabled:opacity-50">
                <svg
                  className="w-5 h-5"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12"
                  />
                </svg>
                Upload Image
              </div>
            </label>

            <button
              onClick={handleTakePhoto}
              className="flex-1 sm:flex-none bg-white border-2 border-teal-600 text-teal-600 hover:bg-teal-50 font-medium py-3 px-6 rounded-lg transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
              disabled={isLoading || isOcrLoading}
            >
              <svg
                className="w-5 h-5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z"
                />
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M15 13a3 3 0 11-6 0 3 3 0 016 0z"
                />
              </svg>
              Take Photo
            </button>
          </div>
        )}

        {/* Camera Container - Hidden by default */}
        <div id="camera-container" className="hidden mb-6">
          <video ref={videoRef} autoPlay className="w-full rounded-lg mb-4" />
          <canvas ref={canvasRef} className="hidden" />
          <Button
            onClick={handleCapturePhoto}
            className="w-full bg-teal-600 hover:bg-teal-700"
            disabled={isOcrLoading}
          >
            Capture Photo
          </Button>
        </div>

        {/* Tips Section */}
        <div className="bg-teal-50 rounded-xl p-6 mb-8">
          <h3 className="font-semibold text-gray-900 text-center mb-4">
            For best results:
          </h3>
          <ul className="space-y-2 text-gray-700 text-sm">
            <li className="flex items-start gap-2">
              <span className="text-teal-600 mt-1">•</span>
              <span>Take photo in good lighting</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-teal-600 mt-1">•</span>
              <span>Ensure all text is visible and in focus</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-teal-600 mt-1">•</span>
              <span>Place prescription on a dark, flat surface</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-teal-600 mt-1">•</span>
              <span>Avoid shadows and glare</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-teal-600 mt-1">•</span>
              <span>Capture the entire prescription</span>
            </li>
          </ul>
        </div>

        {/* Preview and Text Extraction */}
        {uploadedImage && (
          <div className="space-y-6">
            {ocrError && (
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>{ocrError}</AlertDescription>
              </Alert>
            )}
            <div>
              <h3 className="font-semibold text-gray-900 mb-3">Preview:</h3>
              <img
                src={uploadedImage || "/placeholder.svg"}
                alt="Uploaded prescription"
                className="w-full rounded-lg border-2 border-gray-200 max-h-64 object-cover"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-semibold text-gray-900">Extracted Text:</h3>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setShowTextInput(!showTextInput)}
                  className="text-teal-600 border-teal-600 hover:bg-teal-50"
                >
                  {showTextInput ? 'Done' : 'Edit'}
                </Button>
              </div>
              {showTextInput ? (
                <textarea
                  value={extractedText}
                  onChange={(e) => setExtractedText(e.target.value)}
                  className="w-full h-32 p-4 border-2 border-teal-200 rounded-lg font-mono text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
                  placeholder="Edit the extracted text here..."
                />
              ) : (
                <div className="bg-gray-50 p-4 rounded-lg border-2 border-gray-200 font-mono text-sm whitespace-pre-wrap max-h-32 overflow-y-auto">
                  {isOcrLoading ? 'Extracting text...' : extractedText}
                </div>
              )}
            </div>

            <Button
              onClick={handleManualText}
              className="w-full bg-teal-600 hover:bg-teal-700 text-white font-semibold py-3"
              disabled={isLoading || isOcrLoading || !extractedText.trim()}
            >
              {isLoading ? 'Analyzing...' : 'Analyze Prescription'}
            </Button>
          </div>
        )}
      </Card>
    </div>
  );
}
