import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  BookOpen,
  CheckCircle2,
  Play,
  RotateCcw,
  ExternalLink,
  ShieldAlert,
  ChevronRight,
  Terminal
} from 'lucide-react';
import { Modal } from '../common/Modal';
import { Runbook } from '../../types';
import { mockRunbookService } from '../../services/mockRunbookService';

interface RunbookPreviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  runbookId: string | null;
}

export const RunbookPreviewModal: React.FC<RunbookPreviewModalProps> = ({
  isOpen,
  onClose,
  runbookId
}) => {
  const navigate = useNavigate();
  const runbook: Runbook | undefined = runbookId
    ? mockRunbookService.getRunbookById(runbookId)
    : undefined;

  const [activeStep, setActiveStep] = useState(1);
  const [executingStep, setExecutingStep] = useState<number | null>(null);
  const [completedSteps, setCompletedSteps] = useState<number[]>([]);

  if (!isOpen || !runbook) return null;

  const handleSimulateStep = (stepNumber: number) => {
    setExecutingStep(stepNumber);
    mockRunbookService.executeStepSimulated(runbook.id, stepNumber).then(() => {
      setExecutingStep(null);
      if (!completedSteps.includes(stepNumber)) {
        setCompletedSteps([...completedSteps, stepNumber]);
      }
      if (stepNumber < runbook.steps.length) {
        setActiveStep(stepNumber + 1);
      }
    });
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`${runbook.id}: ${runbook.title}`}
      subtitle={`Service: ${runbook.service} • Category: ${runbook.category} • ${runbook.successRate}% Success Rate`}
      maxWidth="3xl"
    >
      <div className="space-y-5">
        {/* Purpose & Pre-requisites */}
        <div className="rounded-xl border border-slate-800 bg-slate-850/60 p-4">
          <h4 className="text-xs font-semibold text-slate-300 uppercase tracking-wider">Purpose</h4>
          <p className="mt-1 text-xs text-slate-300 leading-relaxed">{runbook.purpose}</p>

          <div className="mt-3 border-t border-slate-800/80 pt-3">
            <h5 className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
              Prerequisites
            </h5>
            <ul className="mt-1.5 list-disc list-inside space-y-1 text-xs text-slate-400">
              {runbook.prerequisites.map((p, i) => (
                <li key={i}>{p}</li>
              ))}
            </ul>
          </div>
        </div>

        {/* Steps Interactive Checklist */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-bold text-white uppercase tracking-wider">
              Execution Procedures ({completedSteps.length}/{runbook.steps.length} Completed)
            </h4>
            <span className="text-[11px] text-emerald-400 font-mono">
              Historical Success: {runbook.successRate}%
            </span>
          </div>

          <div className="space-y-2.5">
            {runbook.steps.map((st) => {
              const isDone = completedSteps.includes(st.stepNumber);
              const isRunning = executingStep === st.stepNumber;
              const isCurrent = activeStep === st.stepNumber;

              return (
                <div
                  key={st.stepNumber}
                  className={`rounded-xl border p-3.5 transition-all ${
                    isDone
                      ? 'border-emerald-500/30 bg-emerald-500/5'
                      : isCurrent
                      ? 'border-indigo-500/50 bg-indigo-950/20'
                      : 'border-slate-800 bg-slate-900/60'
                  }`}
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <div
                        className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                          isDone
                            ? 'bg-emerald-500 text-white'
                            : isCurrent
                            ? 'bg-indigo-600 text-white'
                            : 'bg-slate-800 text-slate-400'
                        }`}
                      >
                        {isDone ? <CheckCircle2 size={14} /> : st.stepNumber}
                      </div>
                      <span className="text-xs font-semibold text-white">{st.title}</span>
                    </div>

                    <button
                      onClick={() => handleSimulateStep(st.stepNumber)}
                      disabled={isRunning || isDone}
                      className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1 text-xs font-semibold transition-colors ${
                        isDone
                          ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 cursor-default'
                          : isRunning
                          ? 'bg-indigo-600/30 text-indigo-300 border border-indigo-500/40'
                          : 'bg-indigo-600 text-white hover:bg-indigo-500'
                      }`}
                    >
                      {isRunning ? (
                        <>
                          <RotateCcw size={12} className="animate-spin" />
                          <span>Simulating...</span>
                        </>
                      ) : isDone ? (
                        <>
                          <CheckCircle2 size={12} />
                          <span>Step Executed</span>
                        </>
                      ) : (
                        <>
                          <Play size={12} />
                          <span>Run Step</span>
                        </>
                      )}
                    </button>
                  </div>

                  <p className="mt-2 text-xs text-slate-300 pl-8">{st.instruction}</p>

                  {st.command && (
                    <div className="mt-2.5 ml-8 flex items-center gap-2 rounded-lg bg-slate-950 px-3 py-1.5 font-mono text-[11px] text-cyan-300 border border-slate-800">
                      <Terminal size={12} className="text-slate-400 shrink-0" />
                      <span className="truncate">{st.command}</span>
                    </div>
                  )}

                  <p className="mt-2 ml-8 text-[11px] text-slate-400">
                    <strong className="text-slate-300">Expected: </strong>
                    {st.expectedResult}
                  </p>
                </div>
              );
            })}
          </div>
        </div>

        {/* Rollback Procedure */}
        <div className="rounded-xl border border-rose-500/20 bg-rose-500/5 p-3.5">
          <div className="flex items-center gap-2 text-xs font-semibold text-rose-400 mb-1">
            <ShieldAlert size={14} />
            <span>Rollback Procedure</span>
          </div>
          <p className="text-xs text-slate-300 leading-relaxed">{runbook.rollbackProcedure}</p>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between border-t border-slate-800 pt-4">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-slate-700 bg-slate-800 px-4 py-2 text-xs font-medium text-slate-300 hover:bg-slate-750"
          >
            Close Preview
          </button>
          <button
            type="button"
            onClick={() => {
              onClose();
              navigate(`/runbooks/${runbook.id}`);
            }}
            className="flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-500"
          >
            <span>Open Full Runbook Runner</span>
            <ExternalLink size={13} />
          </button>
        </div>
      </div>
    </Modal>
  );
};
