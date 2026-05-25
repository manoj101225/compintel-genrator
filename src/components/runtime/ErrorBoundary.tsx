'use client';

import React from 'react';
import { ErrorBoundary, FallbackProps } from 'react-error-boundary';

// Premium Fallback UI for rendering errors
const ErrorFallback: React.FC<FallbackProps> = ({ error, resetErrorBoundary }) => {
  return (
    <div className="flex flex-col gap-4 bg-red-950/20 border border-red-900/35 rounded-xl p-5 w-full max-w-2xl text-left shadow-lg">
      <div className="flex items-center gap-3">
        <div className="flex items-center justify-center w-8 h-8 rounded-full bg-red-900/30 text-red-400">
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
        </div>
        <div>
          <h4 className="text-sm font-semibold text-red-200">Dynamic Rendering Error</h4>
          <p className="text-xs text-red-400/80 mt-0.5">The runtime failed to render this metadata-driven component.</p>
        </div>
      </div>

      <div className="bg-zinc-950/70 border border-red-950/60 rounded-lg p-3">
        <span className="text-xs font-semibold text-red-400 block mb-1">Diagnostic Log:</span>
        <pre className="text-[10px] font-mono text-zinc-400 whitespace-pre-wrap break-all leading-relaxed">
          {(error as any)?.message || String(error) || 'Unknown runtime rendering exception'}
        </pre>
      </div>

      <div className="flex justify-end pt-1">
        <button
          onClick={resetErrorBoundary}
          className="flex items-center justify-center px-4 py-1.5 text-xs font-semibold text-white bg-red-700 hover:bg-red-650 active:bg-red-800 rounded-lg outline-none transition-all duration-200"
        >
          Try Reloading Component
        </button>
      </div>
    </div>
  );
};

interface RuntimeErrorBoundaryProps {
  children: React.ReactNode;
  onReset?: () => void;
}

export const RuntimeErrorBoundary: React.FC<RuntimeErrorBoundaryProps> = ({ children, onReset }) => {
  return (
    <ErrorBoundary
      FallbackComponent={ErrorFallback}
      onReset={() => {
        if (onReset) onReset();
      }}
    >
      {children}
    </ErrorBoundary>
  );
};
