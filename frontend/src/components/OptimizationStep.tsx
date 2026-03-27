import { Loader, Play } from 'lucide-react';
import { useState } from 'react';
import { createWebSocket } from '../api/client';
import { OptimizationConfig, OptimizationProgress } from '../types';

interface OptimizationStepProps {
  sessionId: string;
  onComplete: () => void;
}

export default function OptimizationStep({ sessionId, onComplete }: OptimizationStepProps) {
  const [config, setConfig] = useState<OptimizationConfig>({
    max_iterations: 50,
    temperature: 0.7,
    model: 'gpt-4o-mini',
  });
  const [progress, setProgress] = useState(0);
  const [logs, setLogs] = useState<string[]>([]);
  const [running, setRunning] = useState(false);
  const [completed, setCompleted] = useState(false);

  const startOptimization = () => {
    setRunning(true);
    setLogs([]);
    setProgress(0);

    const ws = createWebSocket(sessionId);

    ws.onopen = () => {
      ws.send(JSON.stringify(config));
    };

    ws.onmessage = (event) => {
      const data: OptimizationProgress = JSON.parse(event.data);

      if (data.type === 'progress') {
        setProgress(data.value || 0);
        setLogs((prev) => [...prev, data.message]);
      } else if (data.type === 'complete') {
        setProgress(100);
        setLogs((prev) => [...prev, data.message]);
        setCompleted(true);
        setRunning(false);
      } else if (data.type === 'error') {
        setLogs((prev) => [...prev, `ERROR: ${data.message}`]);
        setRunning(false);
      }
    };

    ws.onerror = (error) => {
      console.error('WebSocket error:', error);
      setLogs((prev) => [...prev, 'Connection error occurred']);
      setRunning(false);
    };

    ws.onclose = () => {
      if (running && !completed) {
        setLogs((prev) => [...prev, 'Connection closed']);
        setRunning(false);
      }
    };
  };

  return (
    <div className="max-w-4xl mx-auto">
      <h2 className="text-3xl font-bold text-gray-800 mb-6">Run GEPA Optimization</h2>
      <p className="text-gray-600 mb-8">
        Configure and run the GEPA optimization process to improve your DSPy program.
      </p>

      {!running && !completed && (
        <div className="bg-gray-50 rounded-lg p-6 mb-6">
          <h3 className="text-lg font-semibold mb-4">Configuration</h3>
          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Max Iterations
              </label>
              <input
                type="number"
                value={config.max_iterations}
                onChange={(e) =>
                  setConfig({ ...config, max_iterations: parseInt(e.target.value) })
                }
                className="w-full p-2 border rounded"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Temperature
              </label>
              <input
                type="number"
                step="0.1"
                min="0"
                max="2"
                value={config.temperature}
                onChange={(e) =>
                  setConfig({ ...config, temperature: parseFloat(e.target.value) })
                }
                className="w-full p-2 border rounded"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Model
              </label>
              <select
                value={config.model}
                onChange={(e) => setConfig({ ...config, model: e.target.value })}
                className="w-full p-2 border rounded"
              >
                <option value="gpt-4o-mini">GPT-4o Mini</option>
                <option value="gpt-4o">GPT-4o</option>
                <option value="gpt-3.5-turbo">GPT-3.5 Turbo</option>
              </select>
            </div>
          </div>
        </div>
      )}

      {(running || completed) && (
        <div className="bg-white border rounded-lg p-6 mb-6">
          <div className="mb-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-gray-700">Progress</span>
              <span className="text-sm font-medium text-gray-700">{progress}%</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-4">
              <div
                className="bg-blue-600 h-4 rounded-full transition-all duration-300"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>

          <div className="bg-gray-900 rounded-lg p-4 h-64 overflow-y-auto">
            <div className="font-mono text-sm text-green-400 space-y-1">
              {logs.map((log, idx) => (
                <div key={idx}>{log}</div>
              ))}
              {running && (
                <div className="flex items-center">
                  <Loader className="w-4 h-4 animate-spin mr-2" />
                  <span>Running...</span>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      <div className="flex gap-4">
        {!running && !completed && (
          <button
            onClick={startOptimization}
            className="flex-1 bg-blue-600 text-white py-3 px-6 rounded-lg font-medium hover:bg-blue-700 transition-colors flex items-center justify-center"
          >
            <Play className="w-5 h-5 mr-2" />
            Start Optimization
          </button>
        )}

        {completed && (
          <button
            onClick={onComplete}
            className="flex-1 bg-green-600 text-white py-3 px-6 rounded-lg font-medium hover:bg-green-700 transition-colors"
          >
            View Results
          </button>
        )}
      </div>
    </div>
  );
}
