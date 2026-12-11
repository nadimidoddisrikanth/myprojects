import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  BrainCircuit,
  Sparkles,
  Zap,
  CheckCircle2,
  ExternalLink,
  ArrowRight,
  BookOpen,
  Layers,
  Bot
} from 'lucide-react';
import { SeverityBadge } from '../common/SeverityBadge';
import { useAIAgent } from '../../context/AIAgentContext';

export const AIRecallHighlight: React.FC = () => {
  const navigate = useNavigate();
  const { openChat } = useAIAgent();

  return (
    <div className="relative overflow-hidden rounded-2xl border border-indigo-500/40 bg-gradient-to-br from-slate-900 via-indigo-950/30 to-purple-950/20 p-5 sm:p-6 shadow-xl shadow-indigo-500/5">
      {/* Background ambient glow effect */}
      <div className="absolute top-0 right-0 -mt-10 -mr-10 h-48 w-48 rounded-full bg-indigo-500/10 blur-3xl pointer-events-none" />

      {/* Header with Powered By Organizational Memory label */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-indigo-500/20 pb-4">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-tr from-indigo-600 to-purple-600 text-white shadow-md shadow-indigo-500/30">
            <BrainCircuit size={20} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-base font-bold text-white">AI Recall Insights</h3>
              <span className="flex items-center gap-1 rounded-full bg-purple-500/20 px-2 py-0.5 text-[10px] font-bold text-purple-300 border border-purple-500/30">
                <Sparkles size={11} />
                <span>3 SIMILAR INCIDENTS FOUND</span>
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              Matched against active incident <span className="font-mono text-indigo-300 font-semibold">INC-1042</span> (Payment API Latency)
            </p>
          </div>
        </div>

        <div className="inline-flex items-center gap-1.5 rounded-full border border-indigo-500/30 bg-indigo-500/10 px-3 py-1 text-[11px] font-semibold text-indigo-300">
          <Layers size={13} className="text-indigo-400" />
          <span>Powered by Organizational Memory</span>
        </div>
      </div>

      {/* Highlight Recalled Case Card */}
      <div className="mt-5 rounded-xl border border-indigo-500/30 bg-slate-900/80 p-4 sm:p-5 backdrop-blur-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="font-mono text-sm font-bold text-indigo-400">INC-0871</span>
            <span className="text-sm font-semibold text-white">Payment API Latency Spike</span>
            <SeverityBadge severity="critical" size="sm" />
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-400">Semantic Similarity:</span>
            <div className="flex items-center gap-1.5 rounded-lg bg-emerald-500/10 px-2.5 py-1 text-xs font-bold text-emerald-400 border border-emerald-500/20">
              <Zap size={13} />
              <span>94% Match</span>
            </div>
          </div>
        </div>

        {/* Diagnosis & Resolution breakdown */}
        <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4 border-t border-slate-800/80 pt-4 text-xs">
          <div className="rounded-lg bg-slate-850/60 p-3.5 border border-slate-800">
            <div className="flex items-center gap-1.5 text-rose-400 font-semibold mb-1">
              <span className="h-1.5 w-1.5 rounded-full bg-rose-400"></span>
              <span>Identified Root Cause</span>
            </div>
            <p className="text-slate-300 leading-relaxed">
              Database connection pool exhaustion under sudden traffic surge. HikariCP waiting threads exceeded maximum pool limit (50 connections).
            </p>
          </div>

          <div className="rounded-lg bg-slate-850/60 p-3.5 border border-slate-800">
            <div className="flex items-center gap-1.5 text-emerald-400 font-semibold mb-1">
              <CheckCircle2 size={13} />
              <span>Successful Resolution</span>
            </div>
            <p className="text-slate-300 leading-relaxed">
              Increased connection pool size from 50 to 100 via ConfigMap patch and executed rolling restart of affected payment workers.
            </p>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="mt-5 flex flex-col sm:flex-row items-center justify-between gap-3 border-t border-slate-800/80 pt-4">
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <BookOpen size={14} className="text-indigo-400" />
            <span>Recommended Runbook: <strong className="text-white">RB-021 (Database Connection Pool Recovery)</strong></span>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 w-full sm:w-auto">
            <button
              onClick={() =>
                openChat(
                  'How do I resolve INC-1042 based on historical incident INC-0871? Give me the exact commands.',
                  'INC-1042'
                )
              }
              className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 rounded-lg border border-indigo-500/40 bg-gradient-to-r from-indigo-950/80 to-purple-950/80 px-3 py-2 text-xs font-semibold text-indigo-200 hover:border-indigo-400 hover:text-white transition-colors cursor-pointer shadow-sm"
            >
              <Bot size={14} className="text-indigo-400" />
              <span>Ask AI Copilot</span>
            </button>
            <button
              onClick={() => navigate('/incidents/INC-1042')}
              className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 px-3.5 py-2 text-xs font-semibold text-slate-200 hover:bg-slate-750 transition-colors"
            >
              <span>View Details</span>
              <ExternalLink size={13} />
            </button>
            <button
              onClick={() => navigate('/runbooks/RB-021')}
              className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white shadow-md shadow-indigo-600/30 hover:bg-indigo-500 transition-colors"
            >
              <Zap size={14} />
              <span>Use Resolution</span>
              <ArrowRight size={13} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
