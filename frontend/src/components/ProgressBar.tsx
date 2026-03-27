import { Check } from 'lucide-react';

type Step = 'upload' | 'augment' | 'split' | 'generate' | 'optimize' | 'results';

interface ProgressBarProps {
  currentStep: Step;
}

const steps: { id: Step; label: string }[] = [
  { id: 'upload', label: 'Upload Data' },
  { id: 'augment', label: 'Augment' },
  { id: 'split', label: 'Split Dataset' },
  { id: 'generate', label: 'Generate Code' },
  { id: 'optimize', label: 'Optimize' },
  { id: 'results', label: 'Results' },
];

export default function ProgressBar({ currentStep }: ProgressBarProps) {
  const currentIndex = steps.findIndex((s) => s.id === currentStep);

  return (
    <div className="w-full">
      <div className="flex items-center justify-between">
        {steps.map((step, index) => {
          const isCompleted = index < currentIndex;
          const isCurrent = index === currentIndex;

          return (
            <div key={step.id} className="flex items-center flex-1">
              <div className="flex flex-col items-center flex-1">
                <div
                  className={`w-12 h-12 rounded-full flex items-center justify-center font-bold transition-all ${
                    isCompleted
                      ? 'bg-green-500 text-white'
                      : isCurrent
                      ? 'bg-blue-600 text-white ring-4 ring-blue-200'
                      : 'bg-gray-300 text-gray-600'
                  }`}
                >
                  {isCompleted ? <Check className="w-6 h-6" /> : index + 1}
                </div>
                <p
                  className={`mt-2 text-sm font-medium whitespace-nowrap ${
                    isCurrent ? 'text-blue-600' : 'text-gray-600'
                  }`}
                >
                  {step.label}
                </p>
              </div>
              {index < steps.length - 1 && (
                <div
                  className={`h-1 flex-1 mx-2 transition-all ${
                    isCompleted ? 'bg-green-500' : 'bg-gray-300'
                  }`}
                />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
