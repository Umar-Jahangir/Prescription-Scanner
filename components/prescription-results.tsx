'use client';

import React from "react"

import { Alert, AlertDescription } from '@/components/ui/alert';
import { Card } from '@/components/ui/card';
import { AlertTriangle, AlertCircle, CheckCircle2, Heart } from 'lucide-react';
import type { PrescriptionResult, Drug } from '@/lib/prescription-processor';

interface PrescriptionResultsProps {
  result: PrescriptionResult;
  imageUrl?: string;
}

export function PrescriptionResults({ result, imageUrl }: PrescriptionResultsProps) {
  const getPrescribedText = (drug: Drug) => {
    const hasDosage = drug.dosage > 0;
    const hasFrequency = Boolean(drug.frequency);
    if (!hasDosage && !hasFrequency) return 'Not specified';
    const dosage = hasDosage ? `${drug.dosage} ${drug.unit}` : 'Not specified';
    return hasFrequency ? `${dosage} • ${drug.frequency}` : dosage;
  };

  const getTimesPerDay = (drug: Drug) => {
    const freq = drug.frequency?.toLowerCase() || '';
    if (!freq) return 'Not specified';
    if (freq.includes('once daily') || freq.includes('od')) return '1 time/day';
    if (freq.includes('twice daily') || freq.includes('bid')) return '2 times/day';
    if (freq.includes('three times daily') || freq.includes('thrice daily') || freq.includes('tid')) {
      return '3 times/day';
    }
    if (freq.includes('four times daily') || freq.includes('qid')) return '4 times/day';
    const everyHoursMatch = freq.match(/every\s+(\d+)\s+hours?/);
    if (everyHoursMatch) {
      const hours = Number(everyHoursMatch[1]);
      if (hours > 0) {
        const times = Math.round(24 / hours);
        return `${times} times/day`;
      }
    }
    if (freq.includes('q') && freq.includes('h')) {
      const qh = freq.match(/q(\d+)h/);
      if (qh) {
        const hours = Number(qh[1]);
        if (hours > 0) {
          const times = Math.round(24 / hours);
          return `${times} times/day`;
        }
      }
    }
    if (freq.includes('stat')) return '1 time (stat)';
    if (freq.includes('bed')) return '1 time/day';
    return 'Not specified';
  };

  const getRiskIcon = (riskLevel: 'safe' | 'warning' | 'danger') => {
    switch (riskLevel) {
      case 'danger':
        return <AlertTriangle className="w-5 h-5 text-red-600" />;
      case 'warning':
        return <AlertCircle className="w-5 h-5 text-yellow-600" />;
      case 'safe':
        return <CheckCircle2 className="w-5 h-5 text-green-600" />;
    }
  };

  const getRiskColor = (riskLevel: 'safe' | 'warning' | 'danger') => {
    switch (riskLevel) {
      case 'danger':
        return 'bg-red-50 border-red-200';
      case 'warning':
        return 'bg-yellow-50 border-yellow-200';
      case 'safe':
        return 'bg-green-50 border-green-200';
    }
  };

  const getOverallAlertColor = () => {
    switch (result.overallRisk) {
      case 'danger':
        return 'bg-red-100 border-red-300 text-red-800';
      case 'warning':
        return 'bg-yellow-100 border-yellow-300 text-yellow-800';
      case 'safe':
        return 'bg-green-100 border-green-300 text-green-800';
    }
  };

  return (
    <div className="w-full space-y-6">
      {/* Safety Tips */}
      <Card className="bg-blue-50 border-blue-200 p-6">
        <div className="flex gap-3">
          <Heart className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
          <div>
            <h4 className="font-semibold text-blue-900 mb-2">Safety Reminder:</h4>
            <ul className="text-sm text-blue-800 space-y-1">
              <li>• Always consult your healthcare provider before taking any medication</li>
              <li>• Never exceed the maximum daily dosage without medical supervision</li>
              <li>• Report any adverse reactions to your pharmacist or doctor immediately</li>
              <li>• Keep a record of all medications you're taking for your health records</li>
              <li>• This tool provides information support only and does not replace professional medical advice</li>
            </ul>
          </div>
        </div>
      </Card>

      {/* Prescription Image */}
      {imageUrl && (
        <Card className="bg-white border-gray-200 p-6">
          <h4 className="font-semibold text-gray-900 mb-3">Prescription Image:</h4>
          <img
            src={imageUrl}
            alt="Uploaded prescription"
            className="w-full rounded-lg border-2 border-gray-200 max-h-96 object-contain"
          />
        </Card>
      )}

      {/* Medications Table */}
      <Card className="bg-white border-gray-200 p-6">
        <h4 className="font-semibold text-gray-900 mb-3">Medication Summary:</h4>
        {result.drugs.length === 0 ? (
          <p className="text-gray-600 text-sm">No medications to summarize.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm border-collapse">
              <thead>
                <tr className="text-left border-b border-gray-200">
                  <th className="py-2 pr-4 font-semibold text-gray-900">Medicine</th>
                  <th className="py-2 pr-4 font-semibold text-gray-900">Prescribed / Frequency</th>
                  <th className="py-2 pr-4 font-semibold text-gray-900">Times Per Day</th>
                  <th className="py-2 pr-4 font-semibold text-gray-900">Duration</th>
                  <th className="py-2 font-semibold text-gray-900">What It Does</th>
                </tr>
              </thead>
              <tbody>
                {result.drugs.map((drug, index) => (
                  <tr key={`${drug.name}-${index}`} className="border-b border-gray-100">
                    <td className="py-2 pr-4 text-gray-800 font-medium">{drug.name}</td>
                    <td className="py-2 pr-4 text-gray-700">{getPrescribedText(drug)}</td>
                    <td className="py-2 pr-4 text-gray-700">{getTimesPerDay(drug)}</td>
                    <td className="py-2 pr-4 text-gray-700">{drug.duration || 'Not specified'}</td>
                    <td className="py-2 text-gray-700">{drug.indication || 'Not found'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <p className="text-xs text-gray-500 mt-3">
          “What It Does” is sourced from OpenFDA drug labels and may be incomplete.
        </p>
      </Card>

      {/* Extracted Text */}
      <Card className="bg-gray-50 border-gray-200 p-6">
        <h4 className="font-semibold text-gray-900 mb-3">Original Text:</h4>
        <pre className="text-sm font-mono text-gray-700 overflow-x-auto whitespace-pre-wrap break-words">
          {result.extractedText}
        </pre>
      </Card>
    </div>
  );
}

interface DrugCardProps {
  drug: Drug;
  getRiskIcon: (riskLevel: 'safe' | 'warning' | 'danger') => React.ReactNode;
  getRiskColor: (riskLevel: 'safe' | 'warning' | 'danger') => string;
}

function DrugCard({ drug, getRiskIcon, getRiskColor }: DrugCardProps) {
  return (
    <Card className={`border-2 p-6 ${getRiskColor(drug.riskLevel)}`}>
      <div className="flex items-start gap-3 mb-4">
        {getRiskIcon(drug.riskLevel)}
        <div className="flex-1">
          <h4 className="font-bold text-lg text-gray-900">{drug.name}</h4>
          <p className="text-sm text-gray-700">
            {drug.dosage > 0 ? `${drug.dosage} ${drug.unit}` : 'Dosage not specified'}
            {drug.frequency && ` - ${drug.frequency}`}
          </p>
        </div>
      </div>

      <div className="space-y-3">
        <div className="bg-white bg-opacity-70 rounded p-3">
          <p className="text-sm font-semibold text-gray-800 mb-2">Dosage Information:</p>
          <div className="space-y-1 text-sm text-gray-700">
            <p>
              <span className="font-semibold">Current Dosage:</span> {drug.dosage} {drug.unit}
            </p>
            <p>
              <span className="font-semibold">Maximum Daily Limit:</span> {drug.maxDailyLimit} mg
            </p>
            {drug.dosage > 0 && (
              <p>
                <span className="font-semibold">Status:</span>{' '}
                <span
                  className={`inline-block px-2 py-1 rounded text-xs font-bold ${
                    drug.isSafe
                      ? 'bg-green-200 text-green-800'
                      : drug.riskLevel === 'warning'
                        ? 'bg-yellow-200 text-yellow-800'
                        : 'bg-red-200 text-red-800'
                  }`}
                >
                  {drug.isSafe ? 'Safe' : drug.riskLevel === 'warning' ? 'Warning' : 'Danger'}
                </span>
              </p>
            )}
          </div>
        </div>

        <p className="text-sm font-semibold text-gray-900">{drug.message}</p>

        {drug.riskLevel !== 'safe' && (
          <Alert className={`border-2 ${drug.riskLevel === 'danger' ? 'bg-red-50 border-red-300' : 'bg-yellow-50 border-yellow-300'}`}>
            <AlertDescription className={drug.riskLevel === 'danger' ? 'text-red-800' : 'text-yellow-800'}>
              Please consult with your pharmacist or healthcare provider before taking this medication.
            </AlertDescription>
          </Alert>
        )}
      </div>
    </Card>
  );
}
