import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  BookOpen,
  ChevronLeft,
  CheckCircle2,
  Play,
  RotateCcw,
  Terminal,
  ShieldAlert,
  Zap,
  Clock,
  Layers,
  ExternalLink,
  Copy,
  Check
} from 'lucide-react';
import { mockRunbookService } from '../services/mockRunbookService';

export const RunbookDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const runbook = id ? mockRunbookService.getRunbookById(id) : undefined;

  const [completedSteps, setCompletedSteps] = useState<number[]>([]);
  const [runningStep, setRunningStep] = useState<number | null>(null);
  const [copiedCommand, setCopiedCommand] = useState<string | null>(null);

  if (!runbook) {
    return (
      <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-12 text-center">
        <BookOpen size={36} className="mx-auto text-indigo-400" />
        <h2 className="mt-4 text-base font-bold text-white">Runbook Not Found</h2>
        <button
          onClick={() => navigate('/runbooks')}
          className="mt-4 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white"
        >
          Return to Runbooks
        </button>
      </div>
    );
  }

  const handleRunStep = (stepNumber: number) => {
    setRunningStep(stepNumber);
    mockRunbookService.executeStepSimulated(runbook.id, stepNumber).then(() => {
      setRunningStep(null);
      if (!completedSteps.includes(stepNumber)) {
        setCompletedSteps([...completedSteps, stepNumber]);
      }
    });
  };

  const handleCopyCmd = (cmd: string) => {
    navigator.clipboard.writeText(cmd);
    setCopiedCommand(cmd);
    setTimeout(() => setCopiedCommand(null), 2000);
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Back button */}
      <div>
        <button
          onClick={() => navigate('/runbooks')}
          className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-white transition-colors"
        >
          <ChevronLeft size={16} />
          <span>Back to All Runbooks</span>
        </button>
      </div>

      {/* Header Card */}
      <div className="rounded-2xl border border-slate-800/80 bg-slate-900/60 p-5 sm:p-6 backdrop-blur-md">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2.5">
              <span className="font-mono text-base font-bold text-indigo-400">{runbook.id}</span>
              <span className="rounded bg-slate-800 px-2 py-0.5 text-[10px] font-semibold text-slate-300 border border-slate-700">
                {runbook.category}
              </span>
              <span className="rounded bg-indigo-500/10 px-2 py-0.5 text-[10px] font-semibold text-indigo-300 border border-indigo-500/20">
                {runbook.service}
              </span>
            </div>

            <h1 className="mt-2 text-xl sm:text-2xl font-bold tracking-tight text-white">
              {runbook.title}
            </h1>
          </div>

          <div className="flex items-center gap-3">
            <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-2 text-center">
              <span className="block text-[10px] text-emerald-400 font-semibold uppercase">Success Rate</span>
              <span className="text-lg font-bold text-emerald-300 font-mono">{runbook.successRate}%</span>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-850 px-4 py-2 text-center">
              <span className="block text-[10px] text-slate-400 font-semibold uppercase">Executed</span>
              <span className="text-lg font-bold text-white font-mono">{runbook.executionCount}x</span>
            </div>
          </div>
        </div>

        {/* Purpose & When to Use */}
        <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4 border-t border-slate-800/80 pt-4 text-xs">
          <div className="rounded-xl bg-slate-850/60 p-4 border border-slate-800">
            <span className="text-indigo-400 font-semibold block mb-1">Operational Purpose</span>
            <p className="text-slate-300 leading-relaxed">{runbook.purpose}</p>
          </div>

          <div className="rounded-xl bg-slate-850/60 p-4 border border-slate-800">
            <span className="text-amber-400 font-semibold block mb-1">When to Use</span>
            <p className="text-slate-300 leading-relaxed">{runbook.whenToUse}</p>
          </div>
        </div>

        {/* Prerequisites */}
        <div className="mt-4 rounded-xl bg-slate-850/40 p-4 border border-slate-800 text-xs">
          <span className="text-slate-300 font-semibold block mb-1">Required Prerequisites</span>
          <ul className="list-disc list-inside space-y-1 text-slate-400">
            {runbook.prerequisites.map((p, i) => (
              <li key={i}>{p}</li>
            ))}
          </ul>
        </div>
      </div>

      {/* Step by Step Execution Procedure */}
      <div className="rounded-2xl border border-slate-800/80 bg-slate-900/60 p-5 sm:p-6 backdrop-blur-md space-y-4">
        <div className="flex items-center justify-between border-b border-slate-800/80 pb-3">
          <div className="flex items-center gap-2">
            <Terminal size={18} className="text-indigo-400" />
            <h3 className="text-base font-bold text-white">Execution Procedures</h3>
          </div>
          <span className="text-xs text-slate-400">
            {completedSteps.length} of {runbook.steps.length} Steps Executed
          </span>
        </div>

        <div className="space-y-3.5">
          {runbook.steps.map((st) => {
            const isDone = completedSteps.includes(st.stepNumber);
            const isRunning = runningStep === st.stepNumber;

            return (
              <div
                key={st.stepNumber}
                className={`rounded-xl border p-4 transition-all ${
                  isDone
                    ? 'border-emerald-500/30 bg-emerald-500/5'
                    : 'border-slate-800 bg-slate-850/60'
                }`}
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div
                      className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                        isDone ? 'bg-emerald-500 text-white' : 'bg-indigo-600 text-white'
                      }`}
                    >
                      {isDone ? <CheckCircle2 size={16} /> : st.stepNumber}
                    </div>
                    <div>
                      <h4 className="text-sm font-semibold text-white">{st.title}</h4>
                      <p className="text-xs text-slate-300 mt-0.5">{st.instruction}</p>
                    </div>
                  </div>

                  <button
                    onClick={() => handleRunStep(st.stepNumber)}
                    disabled={isRunning || isDone}
                    className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold self-start sm:self-auto transition-colors ${
                      isDone
                        ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                        : isRunning
                        ? 'bg-indigo-600/30 text-indigo-300'
                        : 'bg-indigo-600 text-white hover:bg-indigo-500'
                    }`}
                  >
                    {isRunning ? (
                      <>
                        <RotateCcw size={13} className="animate-spin" />
                        <span>Simulating...</span>
                      </>
                    ) : isDone ? (
                      <>
                        <CheckCircle2 size={13} />
                        <span>Verified ✓</span>
                      </>
                    ) : (
                      <>
                        <Play size={13} />
                        <span>Simulate Step</span>
                      </>
                    )}
                  </button>
                </div>

                {st.command && (
                  <div className="mt-3 flex items-center justify-between gap-2 rounded-lg bg-slate-950 p-2.5 font-mono text-xs text-cyan-300 border border-slate-800">
                    <div className="flex items-center gap-2 overflow-x-auto">
                      <span className="text-slate-400 select-none">$</span>
                      <span>{st.command}</span>
                    </div>
                    <button
                      onClick={() => handleCopyCmd(st.command!)}
                      className="rounded p-1 text-slate-400 hover:text-white"
                      title="Copy command"
                    >
                      {copiedCommand === st.command ? (
                        <Check size={14} className="text-emerald-400" />
                      ) : (
                        <Copy size={14} />
                      )}
                    </button>
                  </div>
                )}

                <div className="mt-2.5 flex items-center gap-2 text-xs text-slate-400">
                  <span className="text-emerald-400 font-semibold">Expected Result:</span>
                  <span>{st.expectedResult}</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Expected Result & Rollback */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/5 p-4 text-xs">
          <span className="font-semibold text-emerald-400 block mb-1">Expected Recovery Criteria</span>
          <p className="text-slate-300 leading-relaxed">{runbook.expectedResult}</p>
        </div>

        <div className="rounded-xl border border-rose-500/30 bg-rose-500/5 p-4 text-xs">
          <div className="flex items-center gap-1.5 text-rose-400 font-semibold mb-1">
            <ShieldAlert size={14} />
            <span>Rollback Procedure</span>
          </div>
          <p className="text-slate-300 leading-relaxed">{runbook.rollbackProcedure}</p>
        </div>
      </div>

      {/* Related Incidents */}
      <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-4 text-xs">
        <span className="text-slate-400 font-medium">Historical Related Incidents:</span>
        <div className="mt-2 flex flex-wrap gap-2">
          {runbook.relatedIncidents.map((incId) => (
            <button
              key={incId}
              onClick={() => navigate(`/incidents/${incId}`)}
              className="inline-flex items-center gap-1 font-mono text-xs font-semibold text-indigo-400 bg-indigo-500/10 hover:bg-indigo-500/20 px-2.5 py-1 rounded-lg border border-indigo-500/30 transition-colors"
            >
              <span>{incId}</span>
              <ExternalLink size={11} />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
