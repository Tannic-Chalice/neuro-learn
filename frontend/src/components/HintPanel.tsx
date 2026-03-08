'use client';

import React from 'react';
import { Lightbulb, AlertCircle, ChevronRight } from 'lucide-react';
import { Hint } from '../lib/types';

interface HintPanelProps {
  hints: Hint[];
  currentLevel: number;
  onShowNext: () => void;
}

export const HintPanel: React.FC<HintPanelProps> = ({ hints, currentLevel, onShowNext }) => {
  if (hints.length === 0) {
    return (
      <div className="bg-gray-800 rounded-lg p-4">
        <h2 className="text-lg font-semibold mb-3 flex items-center gap-2">
          <Lightbulb className="w-5 h-5 text-yellow-400" />
          Hints
        </h2>
        <div className="text-sm text-gray-400 text-center py-4">
          No issues detected yet. Run your code to see hints!
        </div>
      </div>
    );
  }

  const getTypeColor = (type: string) => {
    const colors: Record<string, string> = {
      'race': 'bg-red-900/20 border-red-700 text-red-200',
      'deadlock': 'bg-orange-900/20 border-orange-700 text-orange-200',
      'api': 'bg-blue-900/20 border-blue-700 text-blue-200',
      'conceptual': 'bg-yellow-900/20 border-yellow-700 text-yellow-200',
    };
    return colors[type] || 'bg-gray-700 border-gray-600';
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'race':
        return '⚡';
      case 'deadlock':
        return '🔒';
      case 'api':
        return '🔧';
      case 'conceptual':
        return '💡';
      default:
        return '⚠️';
    }
  };

  return (
    <div className="bg-gray-800 rounded-lg p-4">
      <h2 className="text-lg font-semibold mb-3 flex items-center gap-2">
        <Lightbulb className="w-5 h-5 text-yellow-400" />
        Hints
        <span className="text-sm font-normal text-gray-400">
          (Showing {Math.min(currentLevel + 1, hints.length)} of {hints.length})
        </span>
      </h2>

      <div className="space-y-3">
        {hints.slice(0, currentLevel + 1).map((hint, idx) => (
          <div
            key={idx}
            className={`p-3 rounded border ${getTypeColor(hint.type)}`}
          >
            <div className="flex items-start gap-2">
              <span className="text-lg flex-shrink-0">{getTypeIcon(hint.type)}</span>
              <div className="flex-1 min-w-0">
                <div className="text-xs font-semibold mb-1 uppercase flex items-center gap-2">
                  Level {hint.level}
                  <span className="px-2 py-0.5 bg-gray-900/50 rounded text-xs">
                    {hint.type}
                  </span>
                </div>
                <div className="text-sm leading-relaxed">{hint.message}</div>
              </div>
            </div>
          </div>
        ))}

        {currentLevel < hints.length - 1 && (
          <button
            onClick={onShowNext}
            className="w-full bg-yellow-600 hover:bg-yellow-700 px-3 py-2.5 rounded text-sm transition flex items-center justify-center gap-2 font-medium"
          >
            Show Next Hint
            <ChevronRight className="w-4 h-4" />
          </button>
        )}

        {currentLevel === hints.length - 1 && hints.length > 0 && (
          <div className="text-xs text-center text-gray-400 pt-2">
            All hints revealed! Try fixing the issues.
          </div>
        )}
      </div>
    </div>
  );
};
