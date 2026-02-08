'use client';

import React from "react"

import { Alert, AlertDescription } from '@/components/ui/alert';
import { Card } from '@/components/ui/card';
import { AlertTriangle, AlertCircle, CheckCircle2, Heart } from 'lucide-react';
import type { PrescriptionResult, Drug } from '@/lib/prescription-processor';

interface PrescriptionResultsProps {
  result: PrescriptionResult;
}

export function PrescriptionResults({ result }: PrescriptionResultsProps) {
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
      {/* Overall Risk Alert */}
      <Alert className={`border-2 ${getOverallAlertColor()}`}>
        <div className="flex items-center gap-2 mb-1">
          {result.overallRisk === 'danger' && <AlertTriangle className="w-5 h-5" />}
          {result.overallRisk === 'warning' && <AlertCircle className="w-5 h-5" />}
          {result.overallRisk === 'safe' && <CheckCircle2 className="w-5 h-5" />}
          <h2 className="font-bold text-lg">
            {result.overallRisk === 'danger' && 'DANGEROUS PRESCRIPTION - REQUIRES REVIEW'}
            {result.overallRisk === 'warning' && 'WARNING: POTENTIAL DOSAGE ISSUES'}
            {result.overallRisk === 'safe' && 'SAFE PRESCRIPTION'}
          </h2>
        </div>
        <AlertDescription>
          {result.overallRisk === 'danger' &&
            'This prescription contains dosages that significantly exceed safe limits. Please consult with a healthcare provider immediately before taking this medication.'}
          {result.overallRisk === 'warning' &&
            'One or more medications have dosages that may exceed recommended limits. Please verify with your pharmacist or doctor.'}
          {result.overallRisk === 'safe' &&
            'All medications in this prescription are within safe dosage limits. However, always follow your doctor\'s instructions.'}
        </AlertDescription>
      </Alert>

      {/* Drugs Information */}
      <div className="space-y-4">
        <h3 className="text-xl font-bold text-gray-900">Medications Found:</h3>

        {result.drugs.length === 0 ? (
          <Card className="bg-gray-50 border-gray-200 p-6 text-center">
            <p className="text-gray-600">
              No recognized medications were found in the prescription text. Try uploading a clearer image or manually entering the prescription details.
            </p>
          </Card>
        ) : (
          result.drugs.map((drug, index) => (
            <DrugCard key={index} drug={drug} getRiskIcon={getRiskIcon} getRiskColor={getRiskColor} />
          ))
        )}
      </div>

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
