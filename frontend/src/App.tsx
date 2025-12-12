import { useState } from 'react';
import AugmentStep from './components/AugmentStep';
import GenerateCodeStep from './components/GenerateCodeStep';
import OptimizationStep from './components/OptimizationStep';
import ProgressBar from './components/ProgressBar';
import ResultsStep from './components/ResultsStep';
import SplitDatasetStep from './components/SplitDatasetStep';
import UploadStep from './components/UploadStep';
import { Example } from './types';

type Step = 'upload' | 'augment' | 'split' | 'generate' | 'optimize' | 'results';

function App() {
  const [step, setStep] = useState<Step>('upload');
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [examples, setExamples] = useState<Example[]>([]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-900 to-gray-900">
      <div className="container mx-auto px-4 py-8">
        <header className="text-center mb-12">
          <h1 className="text-5xl font-bold text-white mb-4">GEPA Optimizer</h1>
          <p className="text-xl text-gray-300">Automated DSPy Program Generation & Optimization</p>
        </header>

        <div className="max-w-6xl mx-auto">
          <ProgressBar currentStep={step} />

          <div className="bg-white rounded-lg shadow-2xl p-8 mt-8">
            {step === 'upload' && (
              <UploadStep
                onComplete={(id, data) => {
                  setSessionId(id);
                  setExamples(data);
                  setStep('augment');
                }}
              />
            )}

            {step === 'augment' && sessionId && (
              <AugmentStep
                sessionId={sessionId}
                examples={examples}
                onComplete={(updatedExamples) => {
                  setExamples(updatedExamples);
                  setStep('split');
                }}
              />
            )}

            {step === 'split' && sessionId && (
              <SplitDatasetStep
                sessionId={sessionId}
                examples={examples}
                onComplete={() => setStep('generate')}
              />
            )}

            {step === 'generate' && sessionId && (
              <GenerateCodeStep
                sessionId={sessionId}
                onNext={() => setStep('optimize')}
                onBack={() => setStep('split')}
              />
            )}

            {step === 'optimize' && sessionId && (
              <OptimizationStep
                sessionId={sessionId}
                onComplete={() => setStep('results')}
              />
            )}

            {step === 'results' && sessionId && (
              <ResultsStep sessionId={sessionId} />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;
