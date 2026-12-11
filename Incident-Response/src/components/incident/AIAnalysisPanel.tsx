import React from 'react';
import {
  BrainCircuit,
  Zap,
  CheckCircle2,
  AlertTriangle,
  Server,
  Layers,
  ArrowRight,
  ShieldCheck,
  Bot
} from 'lucide-react';
import { AIAnalysisResult } from '../../types';
import { useAIAgent } from '../../context/AIAgentContext';

interface AIAnalysisPanelProps {
  analysis?: AIAnalysisResult;
  incidentId?: string;
}

export const AIAnalysisPanel: React.FC<AIAnalysisPanelProps> = ({ analysis, incidentId }) => {
  const { openChat } = useAIAgent();
  if (!analysis) {
    return (
      <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-6 text-center text-slate-400">
        AI analysis has not been performed on this incident yet.
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-indigo-500/30 bg-gradient-to-br from-slate-900 via-indigo-950/20 to-slate-900 p-5 sm:p-6 backdrop-blur-md">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-indigo-500/20 pb-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-tr from-indigo-600 to-purple-600 text-white shadow-lg shadow-indigo-500/30">
            <BrainCircuit size={20} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-base font-bold text-white">AI Diagnostic Assessment</h3>
              <span className="rounded-full bg-indigo-500/20 px-2 py-0.5 text-[10px] font-bold text-indigo-300 border border-indigo-500/30">
                ACTIVE RECALL
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              Synthesis from vector comparison across 1,284 historical incident post-mortems
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 self-start sm:self-auto">
          {/* Ask AI Agent for Solution Button */}
          <button
            onClick={() =>
              openChat(
                'How do I resolve this incident? Please provide step-by-step remediation commands and runbook advice.',
                incidentId
              )
            }
            className="flex items-center gap-1.5 rounded-xl border border-indigo-500/40 bg-gradient-to-r from-indigo-950/80 to-purple-950/80 hover:border-indigo-400 px-3.5 py-2 text-xs font-semibold text-indigo-200 hover:text-white transition-all cursor-pointer shadow-sm shadow-indigo-950/50"
          >
            <Bot size={15} className="text-indigo-400" />
            <span>Ask AI Agent for Solution</span>
          </button>

          {/* Confidence Gauge */}
          <div className="flex items-center gap-3 bg-slate-850/80 rounded-xl px-3.5 py-2 border border-slate-800">
            <div className="text-right">
              <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">AI Confidence</p>
              <p className="text-base font-bold text-emerald-400">{analysis.confidenceScore}%</p>
            </div>
            <div className="h-8 w-8 relative flex items-center justify-center">
              <svg className="w-full h-full -rotate-90" viewBox="0 0 36 36">
                <path
                  className="text-slate-800"
                  strokeWidth="3.5"
                  stroke="currentColor"
                  fill="none"
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                />
                <path
                  className="text-emerald-400"
                  strokeDasharray={`${analysis.confidenceScore}, 100`}
                  strokeWidth="3.5"
                  strokeLinecap="round"
                  stroke="currentColor"
                  fill="none"
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                />
              </svg>
              <Zap size={12} className="absolute text-emerald-400" />
            </div>
          </div>
        </div>
      </div>

      {/* Grid: Likely Service, Potential Root Cause, Blast Radius */}
      <div className="mt-5 grid grid-cols-1 md:grid-cols-3 gap-3.5">
        <div className="rounded-xl border border-slate-800/80 bg-slate-850/60 p-4">
          <div className="flex items-center gap-2 text-xs font-semibold text-indigo-300">
            <Server size={14} />
            <span>Likely Origin Service</span>
          </div>
          <h4 className="mt-2 text-sm font-bold text-white">{analysis.likelyService}</h4>
          <p className="mt-1 text-[11px] text-slate-400">
            Correlated with 15 log anomalies and HikariCP trace spikes.
          </p>
        </div>

        <div className="rounded-xl border border-slate-800/80 bg-slate-850/60 p-4 md:col-span-2">
          <div className="flex items-center gap-2 text-xs font-semibold text-rose-400">
            <AlertTriangle size={14} />
            <span>Potential Root Cause</span>
          </div>
          <h4 className="mt-2 text-sm font-bold text-white">{analysis.potentialRootCause}</h4>
          <p className="mt-1 text-[11px] text-slate-400">
            Similar pattern occurred in INC-0871 and INC-0612 during flash traffic spikes.
          </p>
        </div>
      </div>

      {/* Blast Radius & Affected Components */}
      <div className="mt-3.5 rounded-xl border border-slate-800/80 bg-slate-850/60 p-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <span className="text-xs font-semibold text-slate-300">Impact Assessment & Blast Radius</span>
            <p className="text-xs text-slate-400 mt-1 leading-relaxed">{analysis.blastRadius}</p>
          </div>
          <div className="flex flex-wrap gap-1.5 mt-2 sm:mt-0">
            {analysis.affectedComponents.map((comp) => (
              <span
                key={comp}
                className="rounded-md border border-slate-700 bg-slate-800 px-2 py-0.5 font-mono text-[10px] text-slate-300"
              >
                {comp}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Real-time Multi-step Diagnostic Audit Trace */}
      {analysis.analysisSteps && (
        <div className="mt-4 border-t border-slate-800/80 pt-4">
          <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-2">
            AI Diagnostic Execution Steps
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
            {analysis.analysisSteps.map((step, idx) => (
              <div
                key={idx}
                className="rounded-lg bg-slate-900/80 border border-slate-800 p-2.5 text-xs flex flex-col justify-between"
              >
                <div className="flex items-center gap-2">
                  <CheckCircle2 size={13} className="text-emerald-400 shrink-0" />
                  <span className="font-semibold text-slate-200 truncate">{step.name}</span>
                </div>
                <p className="text-[10px] text-slate-400 mt-1 line-clamp-2">{step.detail}</p>
                {step.durationMs && (
                  <span className="text-[9px] font-mono text-indigo-400 mt-1.5 self-end">
                    {step.durationMs}ms
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
