'use client';

import React from 'react';
import { Play, RotateCcw, Code2 } from 'lucide-react';
import { Language, Template } from '../lib/types';

interface ControlPanelProps {
  language: Language;
  template: Template;
  executing: boolean;
  onLanguageChange: (lang: Language) => void;
  onTemplateChange: (template: Template) => void;
  onExecute: () => void;
  onReset: () => void;
}

export const ControlPanel: React.FC<ControlPanelProps> = ({
  language,
  template,
  executing,
  onLanguageChange,
  onTemplateChange,
  onExecute,
  onReset,
}) => {
  return (
    <div className="bg-gray-800 rounded-lg p-4 space-y-4">
      <h2 className="text-lg font-semibold flex items-center gap-2">
        <Code2 className="w-5 h-5" />
        Configuration
      </h2>
      
      <div className="space-y-3">
        <div>
          <label className="block text-sm font-medium mb-2 text-gray-300">
            Programming Language
          </label>
          <select
            value={language}
            onChange={(e) => onLanguageChange(e.target.value as Language)}
            className="w-full bg-gray-700 border border-gray-600 rounded px-3 py-2 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition"
            disabled={executing}
          >
            <option value="c">C</option>
            <option value="python">Python</option>
            <option value="java">Java</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium mb-2 text-gray-300">
            OS Concept Template
          </label>
          <select
            value={template}
            onChange={(e) => onTemplateChange(e.target.value as Template)}
            className="w-full bg-gray-700 border border-gray-600 rounded px-3 py-2 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition"
            disabled={executing}
          >
            <option value="producer-consumer">Producer-Consumer Problem</option>
            <option value="dining-philosophers">Dining Philosophers Problem</option>
          </select>
        </div>

        <div className="pt-2 border-t border-gray-700">
          <p className="text-xs text-gray-400 mb-3">
            {template === 'producer-consumer' 
              ? 'Classic synchronization problem with shared buffer'
              : 'Resource allocation and deadlock prevention problem'}
          </p>
        </div>
      </div>

      <div className="space-y-2 pt-2">
        <button
          onClick={onExecute}
          disabled={executing}
          className="w-full bg-green-600 hover:bg-green-700 disabled:bg-gray-600 disabled:cursor-not-allowed px-4 py-2.5 rounded flex items-center justify-center gap-2 transition font-medium"
        >
          <Play className="w-4 h-4" />
          {executing ? 'Analyzing...' : 'Run Code'}
        </button>

        <button
          onClick={onReset}
          disabled={executing}
          className="w-full bg-gray-700 hover:bg-gray-600 disabled:bg-gray-600 disabled:cursor-not-allowed px-4 py-2.5 rounded flex items-center justify-center gap-2 transition"
        >
          <RotateCcw className="w-4 h-4" />
          Reset to Template
        </button>
      </div>
    </div>
  );
};
