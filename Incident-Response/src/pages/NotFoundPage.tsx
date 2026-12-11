import React from 'react';
import { useNavigate } from 'react-router-dom';
import { BrainCircuit, Home } from 'lucide-react';

export const NotFoundPage: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center text-center p-6">
      <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-indigo-600/20 text-indigo-400 border border-indigo-500/30">
        <BrainCircuit size={32} />
      </div>
      <h1 className="mt-4 text-2xl font-bold text-white">404 - Node Not Found</h1>
      <p className="mt-1 text-xs text-slate-400 max-w-sm">
        The requested routing node or telemetry dashboard does not exist in Organizational Memory.
      </p>
      <button
        onClick={() => navigate('/dashboard')}
        className="mt-6 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-500 transition-colors"
      >
        <Home size={14} />
        <span>Return to Operations Dashboard</span>
      </button>
    </div>
  );
};
