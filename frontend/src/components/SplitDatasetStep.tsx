import { Shuffle } from 'lucide-react';
import { useState } from 'react';
import { splitDataset } from '../api/client';
import { Example } from '../types';

interface SplitDatasetStepProps {
  sessionId: string;
  examples: Example[];
  onComplete: () => void;
}

export default function SplitDatasetStep({ sessionId, examples, onComplete }: SplitDatasetStepProps) {
  const [trainRatio, setTrainRatio] = useState(0.7);
  const [valRatio, setValRatio] = useState(0.15);
  const [loading, setLoading] = useState(false);
  const [split, setSplit] = useState<any>(null);

  const testRatio = 1 - trainRatio - valRatio;
  const total = examples.length;

  const handleSplit = async () => {
    setLoading(true);
    try {
      const result = await splitDataset(sessionId, trainRatio, valRatio);
      setSplit(result);
    } catch (error) {
      console.error('Failed to split dataset:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto">
      <h2 className="text-3xl font-bold text-gray-800 mb-6">Split Dataset</h2>
      <p className="text-gray-600 mb-8">
        Configure how to split your {total} examples into training, validation, and test sets.
      </p>

      <div className="bg-gray-50 rounded-lg p-6 mb-6">
        <div className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Training Set: {(trainRatio * 100).toFixed(0)}% ({Math.floor(total * trainRatio)} examples)
            </label>
            <input
              type="range"
              min="0.5"
              max="0.9"
              step="0.05"
              value={trainRatio}
              onChange={(e) => setTrainRatio(parseFloat(e.target.value))}
              className="w-full"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Validation Set: {(valRatio * 100).toFixed(0)}% ({Math.floor(total * valRatio)} examples)
            </label>
            <input
              type="range"
              min="0.05"
              max="0.3"
              step="0.05"
              value={valRatio}
              onChange={(e) => setValRatio(parseFloat(e.target.value))}
              className="w-full"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Test Set: {(testRatio * 100).toFixed(0)}% ({Math.floor(total * testRatio)} examples)
            </label>
            <div className="w-full h-2 bg-gray-300 rounded"></div>
          </div>
        </div>
      </div>

      {split && (
        <div className="bg-green-50 border border-green-200 rounded-lg p-6 mb-6">
          <h3 className="font-semibold text-green-800 mb-3">Dataset Split Complete</h3>
          <div className="grid grid-cols-3 gap-4">
            <div className="text-center">
              <p className="text-2xl font-bold text-green-700">{split.train}</p>
              <p className="text-sm text-gray-600">Training</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-blue-700">{split.val}</p>
              <p className="text-sm text-gray-600">Validation</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-purple-700">{split.test}</p>
              <p className="text-sm text-gray-600">Test</p>
            </div>
          </div>
        </div>
      )}

      <div className="flex gap-4">
        <button
          onClick={handleSplit}
          disabled={loading}
          className="flex-1 bg-blue-600 text-white py-3 px-6 rounded-lg font-medium hover:bg-blue-700 disabled:bg-gray-300 transition-colors flex items-center justify-center"
        >
          <Shuffle className="w-5 h-5 mr-2" />
          {loading ? 'Splitting...' : 'Split Dataset'}
        </button>

        {split && (
          <button
            onClick={onComplete}
            className="flex-1 bg-green-600 text-white py-3 px-6 rounded-lg font-medium hover:bg-green-700 transition-colors"
          >
            Continue
          </button>
        )}
      </div>
    </div>
  );
}
