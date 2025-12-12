import { CheckCircle, Download } from 'lucide-react';
import { useEffect, useState } from 'react';
import { getResults } from '../api/client';

interface ResultsStepProps {
  sessionId: string;
}

export default function ResultsStep({ sessionId }: ResultsStepProps) {
  const [results, setResults] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchResults = async () => {
      try {
        const data = await getResults(sessionId);
        setResults(data);
      } catch (error) {
        console.error('Failed to fetch results:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchResults();
  }, [sessionId]);

  const downloadResults = () => {
    const dataStr = JSON.stringify(results, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `gepa-results-${sessionId}.json`;
    link.click();
  };

  if (loading) {
    return (
      <div className="text-center py-12">
        <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-600 mx-auto"></div>
        <p className="mt-4 text-gray-600">Loading results...</p>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto">
      <div className="text-center mb-8">
        <CheckCircle className="w-20 h-20 text-green-500 mx-auto mb-4" />
        <h2 className="text-3xl font-bold text-gray-800 mb-2">Optimization Complete!</h2>
        <p className="text-gray-600">
          Your DSPy program has been successfully optimized using GEPA.
        </p>
      </div>

      <div className="bg-white border rounded-lg p-6 mb-6">
        <h3 className="text-xl font-semibold mb-4">Results Summary</h3>
        
        {results && results.status === 'completed' ? (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-blue-50 p-4 rounded-lg">
                <p className="text-sm text-gray-600">Final Score</p>
                <p className="text-2xl font-bold text-blue-600">
                  {results.final_score || 'N/A'}
                </p>
              </div>
              <div className="bg-green-50 p-4 rounded-lg">
                <p className="text-sm text-gray-600">Improvement</p>
                <p className="text-2xl font-bold text-green-600">
                  {results.improvement || 'N/A'}
                </p>
              </div>
            </div>

            <div className="bg-gray-50 rounded-lg p-4">
              <h4 className="font-semibold mb-2">Optimization Details</h4>
              <pre className="text-sm text-gray-700 overflow-auto max-h-64">
                {JSON.stringify(results, null, 2)}
              </pre>
            </div>
          </div>
        ) : (
          <div className="text-center py-8">
            <p className="text-gray-600">
              Optimization completed. Check the logs for details.
            </p>
          </div>
        )}
      </div>

      <div className="flex gap-4">
        <button
          onClick={downloadResults}
          className="flex-1 bg-blue-600 text-white py-3 px-6 rounded-lg font-medium hover:bg-blue-700 transition-colors flex items-center justify-center"
        >
          <Download className="w-5 h-5 mr-2" />
          Download Results
        </button>
        <button
          onClick={() => window.location.reload()}
          className="flex-1 bg-gray-200 text-gray-700 py-3 px-6 rounded-lg font-medium hover:bg-gray-300 transition-colors"
        >
          Start New Session
        </button>
      </div>
    </div>
  );
}
