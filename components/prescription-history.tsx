'use client';

import { useState, useEffect } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Trash2, Clock } from 'lucide-react';
import type { PrescriptionResult } from '@/lib/prescription-processor';

export function PrescriptionHistory() {
  const [history, setHistory] = useState<PrescriptionResult[]>([]);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const stored = localStorage.getItem('prescription-history');
    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        // Parse dates back to Date objects
        const withDates = parsed.map((item: any) => ({
          ...item,
          timestamp: new Date(item.timestamp),
        }));
        setHistory(withDates);
      } catch (e) {
        console.error('Failed to parse history:', e);
      }
    }
  }, []);

  const addToHistory = (result: PrescriptionResult) => {
    const updated = [result, ...history];
    setHistory(updated);
    localStorage.setItem('prescription-history', JSON.stringify(updated));
  };

  const removeFromHistory = (index: number) => {
    const updated = history.filter((_, i) => i !== index);
    setHistory(updated);
    localStorage.setItem('prescription-history', JSON.stringify(updated));
  };

  const clearHistory = () => {
    if (window.confirm('Are you sure you want to clear all prescription history?')) {
      setHistory([]);
      localStorage.removeItem('prescription-history');
    }
  };

  if (!mounted) return null;

  return (
    <div className="w-full space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-xl font-bold text-gray-900 flex items-center gap-2">
          <Clock className="w-5 h-5 text-teal-600" />
          Prescription History
        </h3>
        {history.length > 0 && (
          <Button
            onClick={clearHistory}
            variant="outline"
            size="sm"
            className="text-red-600 border-red-300 hover:bg-red-50 bg-transparent"
          >
            Clear All
          </Button>
        )}
      </div>

      {history.length === 0 ? (
        <Card className="bg-gray-50 border-gray-200 p-6 text-center">
          <p className="text-gray-600">No prescription history yet. Start by scanning or uploading a prescription.</p>
        </Card>
      ) : (
        <div className="space-y-3 max-h-96 overflow-y-auto">
          {history.map((item, index) => (
            <Card key={index} className="p-4 border-gray-200 hover:border-teal-300 transition-colors">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-gray-600">
                    {new Date(item.timestamp).toLocaleString()}
                  </p>
                  <p className="font-semibold text-gray-900 mt-1">
                    {item.drugs.length} medication{item.drugs.length !== 1 ? 's' : ''} found
                  </p>
                  <p className="text-sm text-gray-700 mt-1 line-clamp-2">
                    {item.drugs.map((d) => d.name).join(', ') || 'No medications extracted'}
                  </p>
                  <div className="mt-2 flex items-center gap-2">
                    <span
                      className={`inline-block px-2 py-1 rounded text-xs font-bold ${
                        item.overallRisk === 'safe'
                          ? 'bg-green-200 text-green-800'
                          : item.overallRisk === 'warning'
                            ? 'bg-yellow-200 text-yellow-800'
                            : 'bg-red-200 text-red-800'
                      }`}
                    >
                      {item.overallRisk.charAt(0).toUpperCase() + item.overallRisk.slice(1)}
                    </span>
                  </div>
                </div>
                <Button
                  onClick={() => removeFromHistory(index)}
                  variant="ghost"
                  size="sm"
                  className="text-gray-400 hover:text-red-600 flex-shrink-0"
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
