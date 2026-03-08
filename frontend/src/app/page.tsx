'use client';

import React, { useEffect } from 'react';
import { Code } from 'lucide-react';
import { CodeEditor } from '../components/CodeEditor';
import { ControlPanel } from '../components/ControlPanel';
import { HintPanel } from '../components/HintPanel';
import { OutputPanel } from '../components/OutputPanel';
import { TraceVisualizer } from '../components/TraceVisualizer';
import { useCodeExecution } from '../hooks/useCodeExecution';

export default function Home() {
  const {
    code,
    setCode,
    language,
    setLanguage,
    template,
    setTemplate,
    executing,
    output,
    hints,
    currentHintLevel,
    traces,
    executeCode,
    reset,
    showNextHint,
    loadTemplate,
  } = useCodeExecution();

  useEffect(() => {
    loadTemplate(language, template);
  }, [language, template, loadTemplate]);

  return (
    <div className="min-h-screen bg-gray-900 text-gray-100 p-6">
      <div className="max-w-7xl mx-auto">
        <header className="mb-6">
          <h1 className="text-3xl font-bold mb-2 flex items-center gap-2">
            <Code className="w-8 h-8 text-blue-500" />
            OS Concepts Playground
          </h1>
          <p className="text-gray-400">
            Interactive learning environment for Operating Systems concepts
          </p>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Panel - Controls & Info */}
          <div className="space-y-4">
            <ControlPanel
              language={language}
              template={template}
              executing={executing}
              onLanguageChange={setLanguage}
              onTemplateChange={setTemplate}
              onExecute={executeCode}
              onReset={reset}
            />

            <HintPanel
              hints={hints}
              currentLevel={currentHintLevel}
              onShowNext={showNextHint}
            />

            <TraceVisualizer traces={traces} />
          </div>

          {/* Right Panel - Editor & Output */}
          <div className="lg:col-span-2 space-y-4">
            <div className="bg-gray-800 rounded-lg p-4">
              <h2 className="text-lg font-semibold mb-3">Code Editor</h2>
              <CodeEditor
                code={code}
                language={language}
                onChange={(value) => setCode(value || '')}
              />
            </div>

            <OutputPanel output={output} />
          </div>
        </div>

        <footer className="mt-6 text-center text-sm text-gray-500">
          <p>Django Backend + Next.js Frontend • Docker Sandboxed Execution</p>
        </footer>
      </div>
    </div>
  );
}
