import { Code, Sparkles } from 'lucide-react';
import { useState } from 'react';
import { generateCode, updateCode } from '../api/client';
import { OutputSchema } from '../types';

interface GenerateCodeStepProps {
  sessionId: string;
  onNext: () => void;
  onBack: () => void;
}

export default function GenerateCodeStep({ sessionId, onNext }: GenerateCodeStepProps) {
  const [schema, setSchema] = useState<Record<string, string>>({});
  const [generatedCode, setGeneratedCode] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const [editing, setEditing] = useState(false);

  const addField = () => {
    const fieldName = prompt('Enter field name:');
    if (fieldName) {
      setSchema({ ...schema, [fieldName]: 'string' });
    }
  };

  const removeField = (fieldName: string) => {
    const newSchema = { ...schema };
    delete newSchema[fieldName];
    setSchema(newSchema);
  };

  const handleGenerate = async () => {
    setLoading(true);
    try {
      const outputSchema: OutputSchema = { fields: schema };
      const result = await generateCode(sessionId, outputSchema);
      setGeneratedCode(result.code);
    } catch (error) {
      console.error('Failed to generate code:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    try {
      await updateCode(sessionId, generatedCode);
      onNext();
    } catch (error) {
      console.error('Failed to save code:', error);
    }
  };

  return (
    <div>
      <h2 className="text-3xl font-bold text-gray-800 mb-6">Generate DSPy Code</h2>
      <p className="text-gray-600 mb-8">
        Define the output schema and generate optimized DSPy code using AI.
      </p>

      <div className="grid grid-cols-2 gap-8">
        <div>
          <h3 className="text-xl font-semibold mb-4">Output Schema</h3>
          <div className="bg-gray-50 rounded-lg p-4 mb-4">
            {Object.keys(schema).length === 0 ? (
              <p className="text-gray-500 text-center py-8">No fields defined yet</p>
            ) : (
              <div className="space-y-2">
                {Object.entries(schema).map(([field, type]) => (
                  <div key={field} className="flex items-center justify-between bg-white p-3 rounded">
                    <div>
                      <span className="font-medium text-black">{field}</span>
                      <span className="text-gray-500 ml-2">({type})</span>
                    </div>
                    <button
                      onClick={() => removeField(field)}
                      className="text-red-600 hover:text-red-700 text-sm"
                    >
                      Remove
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <button
            onClick={addField}
            className="w-full bg-gray-200 text-gray-700 py-2 px-4 rounded-lg hover:bg-gray-300 transition-colors mb-4"
          >
            + Add Field
          </button>

          <button
            onClick={handleGenerate}
            disabled={Object.keys(schema).length === 0 || loading}
            className="w-full bg-blue-600 text-white py-3 px-6 rounded-lg font-medium hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors flex items-center justify-center"
          >
            {loading ? (
              <span>Generating...</span>
            ) : (
              <>
                <Sparkles className="w-5 h-5 mr-2" />
                Generate Code
              </>
            )}
          </button>
        </div>

        <div>
          <h3 className="text-xl font-semibold mb-4">Generated Code</h3>
          {generatedCode ? (
            <div>
              <div className="bg-gray-900 rounded-lg p-4 overflow-auto max-h-96 mb-4">
                {editing ? (
                  <textarea
                    value={generatedCode}
                    onChange={(e) => setGeneratedCode(e.target.value)}
                    className="w-full h-80 bg-gray-800 text-green-400 font-mono text-sm p-2 rounded"
                  />
                ) : (
                  <pre className="text-green-400 font-mono text-sm">
                    <code>{generatedCode}</code>
                  </pre>
                )}
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => setEditing(!editing)}
                  className="flex-1 bg-gray-200 text-gray-700 py-2 px-4 rounded-lg hover:bg-gray-300 transition-colors"
                >
                  <Code className="w-4 h-4 inline mr-2" />
                  {editing ? 'Preview' : 'Edit'}
                </button>
                <button
                  onClick={handleSave}
                  className="flex-1 bg-green-600 text-white py-2 px-4 rounded-lg hover:bg-green-700 transition-colors"
                >
                  Save & Continue
                </button>
              </div>
            </div>
          ) : (
            <div className="bg-gray-100 rounded-lg p-12 text-center text-gray-500">
              <Code className="w-16 h-16 mx-auto mb-4 text-gray-400" />
              <p>Generated code will appear here</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
