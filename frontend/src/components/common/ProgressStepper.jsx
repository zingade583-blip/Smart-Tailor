import React from 'react';

const steps = [
  { key: 'Order Created', label: 'Order Created', icon: '📝' },
  { key: 'Stitching', label: 'Stitching', icon: '✂️' },
  { key: 'Ready', label: 'Ready', icon: '✅' },
  { key: 'Delivered', label: 'Delivered', icon: '🎁' },
];

const statusIndex = { 'Order Created': 0, 'Stitching': 1, 'Ready': 2, 'Delivered': 3 };

export default function ProgressStepper({ status }) {
  const currentIndex = statusIndex[status] ?? 0;

  return (
    <div className="w-full py-4">
      <div className="flex items-center justify-between relative">
        {/* Connector line */}
        <div className="absolute top-6 left-0 right-0 h-0.5 bg-slate-200 z-0">
          <div
            className="h-full bg-primary-900 transition-all duration-700 ease-out"
            style={{ width: `${(currentIndex / (steps.length - 1)) * 100}%` }}
          />
        </div>

        {steps.map((step, idx) => {
          const isDone = idx < currentIndex;
          const isCurrent = idx === currentIndex;
          const isPending = idx > currentIndex;

          return (
            <div key={step.key} className="flex flex-col items-center z-10 flex-1">
              <div className={`w-12 h-12 rounded-full flex items-center justify-center text-xl border-2 transition-all duration-500 shadow-sm
                ${isDone ? 'bg-primary-900 border-primary-900' :
                  isCurrent ? 'bg-white border-primary-900 shadow-md scale-110' :
                  'bg-white border-slate-200'}`}>
                {isDone ? '✓' : step.icon}
              </div>
              <p className={`mt-2 text-xs font-medium text-center leading-tight max-w-[80px]
                ${isCurrent ? 'text-primary-900' : isDone ? 'text-slate-600' : 'text-slate-400'}`}>
                {step.label}
              </p>
              {isCurrent && (
                <span className="mt-1 text-xs text-primary-600 font-semibold animate-pulse">● Current</span>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
