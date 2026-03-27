export interface Example {
  id: string;
  input: string;
  output: string;
  context?: string;
}

export interface OutputSchema {
  fields: Record<string, string>;
}

export interface OptimizationConfig {
  max_iterations: number;
  temperature: number;
  model: string;
}

export interface OptimizationProgress {
  type: "progress" | "complete" | "error";
  value?: number;
  message: string;
  results?: any;
}
