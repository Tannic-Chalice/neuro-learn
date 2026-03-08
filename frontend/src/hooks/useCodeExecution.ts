import { useState, useCallback } from 'react';
import { api } from '../lib/api';
import { Language, Template, Hint, TraceEvent, ExecutionResult } from '../lib/types';

export const useCodeExecution = () => {
  const [code, setCode] = useState('');
  const [language, setLanguage] = useState<Language>('c');
  const [template, setTemplate] = useState<Template>('producer-consumer');
  const [executing, setExecuting] = useState(false);
  const [output, setOutput] = useState('');
  const [hints, setHints] = useState<Hint[]>([]);
  const [currentHintLevel, setCurrentHintLevel] = useState(0);
  const [traces, setTraces] = useState<TraceEvent[]>([]);
  const [executionResult, setExecutionResult] = useState<ExecutionResult | null>(null);

  const loadTemplate = useCallback(async (lang: Language, tmpl: Template) => {
    try {
      const templateData = await api.getTemplate(lang, tmpl);
      setCode(templateData.code);
      setOutput('');
      setHints([]);
      setTraces([]);
      setCurrentHintLevel(0);
    } catch (error: any) {
      console.error('Failed to load template:', error);
      setOutput(`Error loading template: ${error.message}\n\nPlease ensure the backend is running.`);
    }
  }, []);

  const executeCode = useCallback(async () => {
    setExecuting(true);
    setOutput('Analyzing code...\n');
    setHints([]);
    setTraces([]);
    setCurrentHintLevel(0);

    try {
      const response = await api.executeCode({
        language,
        template,
        code,
        step_mode: false,
      });

      // Update hints
      const hints = response.analysis.hints || [];
      setHints(hints);

      // Count unique issues (race conditions, deadlocks, missing sync)
      const issueCount = 
        (response.analysis.race_conditions?.length || 0) +
        (response.analysis.deadlocks?.length || 0) +
        (response.analysis.missing_sync?.length || 0);

      // Build output
      let outputText = '=== Execution Started ===\n';
      outputText += `Language: ${language.toUpperCase()}\n`;
      outputText += `Template: ${template}\n`;
      outputText += `Submission ID: ${response.submission_id}\n\n`;

      if (issueCount > 0) {
        outputText += `⚠️  ${issueCount} issue(s) detected (${hints.length} hints available)\n`;
        outputText += `Check the Hints panel for guidance\n\n`;
      } else {
        outputText += `✓ No obvious issues detected\n\n`;
      }

      if (response.execution) {
        outputText += '--- Program Output ---\n';
        outputText += response.execution.stdout || '(no output)';
        
        if (response.execution.stderr) {
          outputText += '\n\n--- Errors/Warnings ---\n';
          outputText += response.execution.stderr;
        }

        outputText += `\n\n--- Execution Statistics ---`;
        outputText += `\nExit Code: ${response.execution.exit_code ?? 'N/A'}`;
        outputText += `\nExecution Time: ${(response.execution.execution_time ?? 0).toFixed(3)}s`;
        outputText += `\nMemory Used: ${response.execution.memory_used ?? 0} KB`;

        setExecutionResult(response.execution);
        setTraces(response.execution.trace_log || []);
      } else {
        outputText += '\n--- Note ---\n';
        outputText += 'Code execution is disabled or Docker is not available.\n';
        outputText += 'Static analysis has been performed.\n';
      }

      outputText += '\n\n=== Analysis Complete ===';
      setOutput(outputText);

    } catch (error: any) {
      const errorMsg = error.message || 'Unknown error occurred';
      setOutput(`❌ Error: ${errorMsg}\n\nPlease check:\n1. Backend is running (http://localhost:8000)\n2. Code syntax is correct\n3. Docker is installed (for execution)\n\nTry again or check the browser console for details.`);
    } finally {
      setExecuting(false);
    }
  }, [code, language, template]);

  const reset = useCallback(() => {
    setOutput('');
    setHints([]);
    setCurrentHintLevel(0);
    setTraces([]);
    setExecutionResult(null);
    loadTemplate(language, template);
  }, [language, template, loadTemplate]);

  const showNextHint = useCallback(() => {
    if (currentHintLevel < hints.length - 1) {
      setCurrentHintLevel(currentHintLevel + 1);
    }
  }, [currentHintLevel, hints.length]);

  return {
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
    executionResult,
    executeCode,
    reset,
    showNextHint,
    loadTemplate,
  };
};