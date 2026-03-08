'use client';

import React from 'react';
import { Terminal, Copy, CheckCircle } from 'lucide-react';

interface OutputPanelProps {
  output: string;
}

export const OutputPanel: React.FC<OutputPanelProps> = ({ output }) => {
  const [copied, setCopied] = React.useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(output);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="bg-gray-800 rounded-lg p-4">
      <div className="flex items-center justify-between mb-3">
        <h2 className="text-lg font-semibold flex items-center gap-2">
          <Terminal className="w-5 h-5" />
          Output
        </h2>
        {output && (
          <button
            onClick={handleCopy}
            className="text-sm text-gray-400 hover:text-gray-200 flex items-center gap-1 transition"
            title="Copy output"
          >
            {copied ? (
              <>
                <CheckCircle className="w-4 h-4 text-green-500" />
                Copied!
              </>
            ) : (
              <>
                <Copy className="w-4 h-4" />
                Copy
              </>
            )}
          </button>
        )}
      </div>
      <pre className="bg-gray-900 text-gray-100 font-mono text-sm p-4 rounded border border-gray-700 whitespace-pre-wrap min-h-64 max-h-96 overflow-auto">
        {output || 'Click "Run Code" to execute and see results...\n\nThe system will:\n• Analyze your code for common OS issues\n• Execute it in a sandboxed Docker container\n• Provide progressive hints if issues are found'}
      </pre>
    </div>
  );
};
