import React, { useState } from 'react';
import {
  AlertCircle,
  Cpu,
  BrainCircuit,
  Search,
  BookOpen,
  CheckCircle2,
  Sparkles,
  ArrowRight
} from 'lucide-react';

interface Stage {
  id: string;
  label: string;
  sub: string;
  icon: React.ComponentType<{ size: number; className?: string }>;
  status: 'active' | 'completed' | 'upcoming';
  detail: string;
}

export const ResponsePipelineVisual: React.FC = () => {
  const [selectedStage, setSelectedStage] = useState<string>('recall');

  const stages: Stage[] = [
    {
      id: 'new_incident',
      label: 'NEW INCIDENT',
      sub: 'Anomaly Detected',
      icon: AlertCircle,
      status: 'completed',
      detail: 'Alertmanager or engineer triggers new incident record with stack traces and telemetry logs.'
    },
    {
      id: 'analyze',
      label: 'ANALYZE',
      sub: 'Context Parsing',
      icon: Cpu,
      status: 'completed',
      detail: 'RecallOps extracts error signatures, topology graphs, and affected microservices.'
    },
    {
      id: 'recall',
      label: 'RECALL',
      sub: 'Vector Search',
      icon: BrainCircuit,
      status: 'active',
      detail: 'Scans 1,284 historical incident post-mortems in Organizational Memory to surface similar cases.'
    },
    {
      id: 'root_cause',
      label: 'ROOT CAUSE',
      sub: 'Pattern Match',
      icon: Search,
      status: 'upcoming',
      detail: 'Correlates previous failure modes (e.g. Hikari connection pool exhaustion under flash traffic).'
    },
    {
      id: 'recommend',
      label: 'RECOMMEND',
      sub: 'Targeted Fix',
      icon: BookOpen,
      status: 'upcoming',
      detail: 'Matches battle-tested runbooks (e.g. RB-021) with historical success rate metrics.'
    },
    {
      id: 'resolve',
      label: 'RESOLVE',
      sub: 'Mitigation Applied',
      icon: CheckCircle2,
      status: 'upcoming',
      detail: 'Engineer executes guided runbook steps and verifies latency recovery.'
    },
    {
      id: 'learn',
      label: 'LEARN',
      sub: 'Memory Compounded',
      icon: Sparkles,
      status: 'upcoming',
      detail: 'New lessons learned are validated and written to memory. Next incident resolves 40% faster!'
    }
  ];

  const currentStage = stages.find((s) => s.id === selectedStage) || stages[2];

  return (
    <div className="rounded-xl border border-slate-800/80 bg-slate-900/60 p-5 backdrop-blur-md">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800/80 pb-3">
        <div>
          <h3 className="text-sm font-semibold text-white">Incident Response Pipeline</h3>
          <p className="text-xs text-slate-400">
            Automated intelligence lifecycle powered by Organizational Memory
          </p>
        </div>
        <span className="text-[11px] font-mono text-indigo-400 bg-indigo-500/10 px-2 py-0.5 rounded border border-indigo-500/20">
          Stage 3 of 7: Historical Recall Active
        </span>
      </div>

      {/* Stepper Workflow horizontal scroll container */}
      <div className="mt-5 overflow-x-auto pb-2">
        <div className="flex items-center min-w-[700px] justify-between gap-1">
          {stages.map((stage, idx) => {
            const Icon = stage.icon;
            const isSelected = stage.id === selectedStage;
            const isCompleted = stage.status === 'completed';
            const isActive = stage.status === 'active';

            return (
              <React.Fragment key={stage.id}>
                <button
                  onClick={() => setSelectedStage(stage.id)}
                  className={`group flex flex-col items-center text-center p-2 rounded-xl transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-indigo-600/20 border border-indigo-500/40 shadow-lg shadow-indigo-500/10'
                      : 'hover:bg-slate-800/60 border border-transparent'
                  }`}
                >
                  <div
                    className={`relative flex h-10 w-10 items-center justify-center rounded-xl border transition-all ${
                      isActive
                        ? 'border-indigo-400 bg-indigo-600 text-white shadow-md shadow-indigo-500/40 scale-105'
                        : isCompleted
                        ? 'border-emerald-500/40 bg-emerald-500/20 text-emerald-400'
                        : 'border-slate-800 bg-slate-800/80 text-slate-400 group-hover:text-slate-300'
                    }`}
                  >
                    <Icon size={18} />
                    {isActive && (
                      <span className="absolute -top-1 -right-1 flex h-2.5 w-2.5">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-cyan-400"></span>
                      </span>
                    )}
                  </div>
                  <span
                    className={`mt-2 text-[10px] font-bold tracking-wider ${
                      isSelected
                        ? 'text-indigo-300'
                        : isActive
                        ? 'text-white'
                        : isCompleted
                        ? 'text-emerald-400'
                        : 'text-slate-400'
                    }`}
                  >
                    {stage.label}
                  </span>
                  <span className="text-[9px] text-slate-400 mt-0.5">{stage.sub}</span>
                </button>

                {idx < stages.length - 1 && (
                  <div className="flex items-center px-1 text-slate-700">
                    <ArrowRight size={14} className={isCompleted ? 'text-emerald-500/60' : ''} />
                  </div>
                )}
              </React.Fragment>
            );
          })}
        </div>
      </div>

      {/* Detail info box for selected stage */}
      <div className="mt-3 rounded-lg border border-indigo-500/20 bg-indigo-950/20 p-3 flex items-start gap-3">
        <div className="rounded-lg bg-indigo-500/10 p-1.5 text-indigo-400 mt-0.5">
          <currentStage.icon size={16} />
        </div>
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-white">{currentStage.label}:</span>
            <span className="text-xs text-indigo-300 font-medium">{currentStage.sub}</span>
          </div>
          <p className="mt-0.5 text-xs text-slate-300 leading-relaxed">{currentStage.detail}</p>
        </div>
      </div>
    </div>
  );
};
