import { FileJson, Upload } from 'lucide-react';
import { useState } from 'react';
import { uploadTrainingData } from '../api/client';
import { Example } from '../types';

interface UploadStepProps {
  onComplete: (sessionId: string, examples: Example[]) => void;
}

export default function UploadStep({ onComplete }: UploadStepProps) {
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
      setError(null);
    }
  };

  const handleUpload = async () => {
    if (!file) {
      setError('Please select a file');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const response = await uploadTrainingData(file);
      onComplete(response.session_id, response.examples);
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to upload file');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      <h2 className="text-3xl font-bold text-gray-800 mb-6">Upload Training Data</h2>
      <p className="text-gray-600 mb-8">
        Upload a JSON or CSV file containing your training examples with input and output fields.
      </p>

      <div className="border-2 border-dashed border-gray-300 rounded-lg p-12 text-center hover:border-blue-500 transition-colors">
        <FileJson className="w-16 h-16 mx-auto text-gray-400 mb-4" />
        <label htmlFor="file-upload" className="cursor-pointer">
          <span className="text-blue-600 hover:text-blue-700 font-medium">
            Choose a file
          </span>
          <input
            id="file-upload"
            type="file"
            accept=".json,.csv"
            onChange={handleFileChange}
            className="hidden"
          />
        </label>
        <p className="text-gray-500 mt-2">or drag and drop</p>
        <p className="text-sm text-gray-400 mt-1">JSON or CSV files only</p>
      </div>

      {file && (
        <div className="mt-4 p-4 bg-blue-50 rounded-lg flex items-center justify-between">
          <div className="flex items-center">
            <FileJson className="w-6 h-6 text-blue-600 mr-3" />
            <span className="text-gray-700 font-medium">{file.name}</span>
          </div>
          <button
            onClick={() => setFile(null)}
            className="text-red-600 hover:text-red-700 text-sm"
          >
            Remove
          </button>
        </div>
      )}

      {error && (
        <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-lg">
          <p className="text-red-600">{error}</p>
        </div>
      )}

      <button
        onClick={handleUpload}
        disabled={!file || loading}
        className="mt-8 w-full bg-blue-600 text-white py-3 px-6 rounded-lg font-medium hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors flex items-center justify-center"
      >
        {loading ? (
          <span>Uploading...</span>
        ) : (
          <>
            <Upload className="w-5 h-5 mr-2" />
            Upload and Continue
          </>
        )}
      </button>
    </div>
  );
}
