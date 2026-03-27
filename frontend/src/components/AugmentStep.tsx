import { Edit2, FileUp, Save } from 'lucide-react';
import { useState } from 'react';
import { updateExamples, uploadContext } from '../api/client';
import { Example } from '../types';

interface AugmentStepProps {
  sessionId: string;
  examples: Example[];
  onComplete: (examples: Example[]) => void;
}

export default function AugmentStep({ sessionId, examples, onComplete }: AugmentStepProps) {
  const [data, setData] = useState<Example[]>(examples);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [uploading, setUploading] = useState<string | null>(null);

  const handleFileUpload = async (exampleId: string, file: File) => {
    setUploading(exampleId);
    try {
      await uploadContext(sessionId, exampleId, file);
      // Update local state
      setData((prev) =>
        prev.map((ex) =>
          ex.id === exampleId ? { ...ex, context: file.name } : ex
        )
      );
    } catch (error) {
      console.error('Failed to upload context:', error);
    } finally {
      setUploading(null);
    }
  };

  const handleEdit = (id: string, field: 'input' | 'output', value: string) => {
    setData((prev) =>
      prev.map((ex) => (ex.id === id ? { ...ex, [field]: value } : ex))
    );
  };

  const handleSave = async () => {
    try {
      await updateExamples(sessionId, data);
      onComplete(data);
    } catch (error) {
      console.error('Failed to update examples:', error);
    }
  };

  return (
    <div>
      <h2 className="text-3xl font-bold text-gray-800 mb-6">Augment Training Data</h2>
      <p className="text-gray-600 mb-8">
        Upload context documents (PDFs) for each example and edit the data as needed.
      </p>

      <div className="overflow-x-auto">
        <table className="w-full border-collapse">
          <thead>
            <tr className="bg-gray-100">
              <th className="border p-3 text-left font-semibold text-black">Input</th>
              <th className="border p-3 text-left font-semibold text-black">Output</th>
              <th className="border p-3 text-left font-semibold text-black">Context</th>
              <th className="border p-3 text-left font-semibold text-black">Actions</th>
            </tr>
          </thead>
          <tbody>
            {data.map((example) => (
              <tr key={example.id} className="hover:bg-gray-50">
                <td className="border p-3">
                  {editingId === example.id ? (
                    <textarea
                      value={example.input}
                      onChange={(e) => handleEdit(example.id, 'input', e.target.value)}
                      className="w-full p-2 border rounded"
                      rows={3}
                    />
                  ) : (
                    <div className="max-h-24 overflow-y-auto text-black">
                      {example.input.substring(0, 200)}
                      {example.input.length > 200 && '...'}
                    </div>
                  )}
                </td>
                <td className="border p-3">
                  {editingId === example.id ? (
                    <textarea
                      value={example.output}
                      onChange={(e) => handleEdit(example.id, 'output', e.target.value)}
                      className="w-full p-2 border rounded"
                      rows={3}
                    />
                  ) : (
                    <div className="max-h-24 overflow-y-auto text-black">
                      {example.output.substring(0, 200)}
                      {example.output.length > 200 && '...'}
                    </div>
                  )}
                </td>
                <td className="border p-3">
                  <label className="cursor-pointer">
                    <input
                      type="file"
                      accept=".pdf,.txt"
                      onChange={(e) => {
                        if (e.target.files && e.target.files[0]) {
                          handleFileUpload(example.id, e.target.files[0]);
                        }
                      }}
                      className="hidden"
                      disabled={uploading === example.id}
                    />
                    <div className="flex items-center text-blue-600 hover:text-blue-700">
                      <FileUp className="w-4 h-4 mr-2" />
                      {uploading === example.id ? 'Uploading...' : example.context || 'Upload'}
                    </div>
                  </label>
                </td>
                <td className="border p-3">
                  <button
                    onClick={() =>
                      setEditingId(editingId === example.id ? null : example.id)
                    }
                    className="text-gray-600 hover:text-gray-800"
                  >
                    <Edit2 className="w-5 h-5" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <button
        onClick={handleSave}
        className="mt-8 bg-blue-600 text-white py-3 px-6 rounded-lg font-medium hover:bg-blue-700 transition-colors flex items-center"
      >
        <Save className="w-5 h-5 mr-2" />
        Save and Continue
      </button>
    </div>
  );
}
