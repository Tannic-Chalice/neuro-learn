export type Language = 'c' | 'python' | 'java';
export type Template = 'producer-consumer' | 'dining-philosophers';

export interface Hint {
  level: number;
  type: string; // 'race', 'deadlock', 'api', 'conceptual', etc.
  message: string;
}

export interface TraceEvent {
  time?: number;
  thread?: string;
  action?: string;
  variable?: string;
  resource?: string;
  value?: any;
  warning?: string;
  timestamp?: number;
  event_type?: string;
  thread_id?: number;
  message?: string;
  data?: any;
}

export interface ExecutionResult {
  id?: number;
  stdout: string;
  stderr: string;
  exit_code: number;
  execution_time: number;
  trace_log: TraceEvent[];
  memory_used: number;
  created_at?: string;
}

export interface AnalysisResult {
  id?: number;
  hints: Hint[];
  race_conditions: any[];
  deadlocks: any[];
  missing_sync: any[];
  created_at?: string;
}

export interface ExecuteCodeResponse {
  submission_id: number;
  analysis: AnalysisResult;
  execution: ExecutionResult | null;
}