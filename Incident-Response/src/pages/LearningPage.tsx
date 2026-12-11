import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Sparkles,
  BrainCircuit,
  CheckCircle2,
  XCircle,
  Edit3,
  ExternalLink,
  ArrowRight,
  Filter,
  Layers,
  ThumbsUp,
  Tag
} from 'lucide-react';
import { mockLearningService } from '../services/mockLearningService';
import { LearningRecord } from '../types';
import { formatRelativeTime } from '../utils/formatters';
import { AIAssistancePanel } from '../components/learning/AIAssistancePanel';
import { ModelTrainerPanel } from '../components/learning/ModelTrainerPanel';

export const LearningPage: React.FC = () => {
  const navigate = useNavigate();
  const [learnings, setLearnings] = useState<LearningRecord[]>(() =>
    mockLearningService.getLearnings()
  );
  const [filter, setFilter] = useState<'all' | 'pending' | 'approved'>('all');
  const [editingItem, setEditingItem] = useState<LearningRecord | null>(null);
  const [trainerIncidentIds, setTrainerIncidentIds] = useState<string[]>([
    'INC-1042',
    'INC-1038',
    'INC-1035',
    'INC-1032'
  ]);

  const handleApprove = (id: string) => {
    const updated = mockLearningService.approveLearning(id, 'Arjun Mehta (Lead SRE)');
    if (updated) {
      setLearnings([...mockLearningService.getLearnings()]);
    }
  };

  const handleReject = (id: string) => {
    mockLearningService.rejectLearning(id);
    setLearnings([...mockLearningService.getLearnings()]);
  };

  const filtered = learnings.filter((l) => {
    if (filter === 'pending') return l.status === 'pending_approval';
    if (filter === 'approved') return l.status === 'approved';
    return true;
  });

  const workflowSteps = [
    { num: 1, title: 'Resolved Incident', desc: 'Incident mitigation concluded' },
    { num: 2, title: 'Extract Root Cause', desc: 'AI structures underlying failure mode' },
    { num: 3, title: 'Capture Resolution', desc: 'SRE verifies effective patch & steps' },
    { num: 4, title: 'Validate Learning', desc: 'Peer review & validation sign-off' },
    { num: 5, title: 'Store in Memory', desc: 'Indexed into vector embedding graph' },
    { num: 6, title: 'Improve Next Incident', desc: 'Auto-recalled with 94%+ match' }
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800/80 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold tracking-tight text-white">Continuous Learning</h1>
            <span className="rounded-full bg-indigo-500/20 px-2.5 py-0.5 text-[10px] font-bold text-indigo-300 border border-indigo-500/30">
              KNOWLEDGE PIPELINE
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Every resolved incident adds verified knowledge to organizational memory.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1.5 rounded-xl border border-slate-800 bg-slate-900/60 p-1 text-xs">
            <button
              onClick={() => setFilter('all')}
              className={`rounded-lg px-3 py-1.5 font-medium transition-colors ${
                filter === 'all' ? 'bg-indigo-600 text-white font-semibold' : 'text-slate-400 hover:text-white'
              }`}
            >
              All ({learnings.length})
            </button>
            <button
              onClick={() => setFilter('pending')}
              className={`rounded-lg px-3 py-1.5 font-medium transition-colors ${
                filter === 'pending'
                  ? 'bg-amber-500/20 text-amber-300 font-semibold border border-amber-500/30'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Pending ({learnings.filter((l) => l.status === 'pending_approval').length})
            </button>
            <button
              onClick={() => setFilter('approved')}
              className={`rounded-lg px-3 py-1.5 font-medium transition-colors ${
                filter === 'approved'
                  ? 'bg-emerald-500/20 text-emerald-300 font-semibold border border-emerald-500/30'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Approved ({learnings.filter((l) => l.status === 'approved').length})
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                const el = document.getElementById('ai-assistance-copilot');
                if (el) el.scrollIntoView({ behavior: 'smooth' });
              }}
              className="inline-flex items-center gap-1.5 rounded-xl border border-cyan-500/30 bg-cyan-500/10 px-3 py-2 text-xs font-semibold text-cyan-300 hover:bg-cyan-500/20 transition-all cursor-pointer"
            >
              <Sparkles size={13} className="text-cyan-400" />
              <span>AI Copilot</span>
            </button>

            <button
              onClick={() => {
                const el = document.getElementById('model-training-studio');
                if (el) el.scrollIntoView({ behavior: 'smooth' });
              }}
              className="inline-flex items-center gap-1.5 rounded-xl border border-purple-500/30 bg-purple-500/10 px-3 py-2 text-xs font-semibold text-purple-300 hover:bg-purple-500/20 transition-all cursor-pointer"
            >
              <BrainCircuit size={13} className="text-purple-400" />
              <span>Train Model</span>
            </button>
          </div>
        </div>
      </div>

      {/* Visual Workflow: Resolved -> Extract -> Capture -> Validate -> Store -> Improve */}
      <div className="rounded-2xl border border-indigo-500/30 bg-gradient-to-r from-indigo-950/40 via-purple-950/20 to-slate-900/60 p-5 backdrop-blur-md">
        <div className="flex items-center justify-between mb-3 border-b border-indigo-500/20 pb-2">
          <div className="flex items-center gap-2 text-xs font-bold text-white uppercase tracking-wider">
            <Sparkles size={15} className="text-purple-400" />
            <span>How RecallOps Gets Smarter After Every Incident</span>
          </div>
          <span className="text-[11px] text-emerald-400 font-mono">+18% Faster MTTR Each Quarter</span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2 text-center">
          {workflowSteps.map((st) => (
            <div
              key={st.num}
              className="rounded-xl border border-slate-800 bg-slate-900/80 p-3 flex flex-col justify-between"
            >
              <div className="text-[10px] font-bold text-indigo-400 font-mono">0{st.num}</div>
              <h5 className="text-xs font-semibold text-white mt-1">{st.title}</h5>
              <p className="text-[10px] text-slate-400 mt-1">{st.desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Learning Cards */}
      <div className="space-y-4">
        {filtered.map((item) => {
          const isPending = item.status === 'pending_approval';

          return (
            <div
              key={item.id}
              className={`rounded-2xl border p-5 backdrop-blur-md transition-all ${
                isPending
                  ? 'border-amber-500/30 bg-amber-500/5'
                  : 'border-slate-800/80 bg-slate-900/60'
              }`}
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <span className="font-mono text-xs font-bold text-indigo-400">{item.id}</span>
                  <span className="text-slate-400">•</span>
                  <span className="font-mono text-xs font-semibold text-slate-300">
                    Source: {item.sourceIncidentId}
                  </span>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-bold border uppercase ${
                      isPending
                        ? 'bg-amber-500/20 text-amber-300 border-amber-500/30'
                        : 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30'
                    }`}
                  >
                    {isPending ? 'Pending Validation' : 'Indexed in Memory ✓'}
                  </span>
                </div>

                <div className="flex items-center gap-2 text-xs text-slate-400">
                  <span>Captured {formatRelativeTime(item.capturedAt)}</span>
                  <span>by <strong className="text-slate-200">{item.capturedBy}</strong></span>
                </div>
              </div>

              {/* Incident Title */}
              <h3 className="mt-2 text-sm font-bold text-white">{item.incidentTitle}</h3>

              {/* Core Key Learning Highlight */}
              <div className="mt-3 rounded-xl border border-indigo-500/30 bg-indigo-950/20 p-3.5">
                <div className="flex items-center gap-1.5 text-xs font-bold text-indigo-300 mb-1">
                  <Sparkles size={14} className="text-indigo-400" />
                  <span>Synthesized Organizational Lesson</span>
                </div>
                <p className="text-xs text-slate-200 leading-relaxed font-medium">
                  &ldquo;{item.keyLearning}&rdquo;
                </p>
              </div>

              {/* Extracted Root Cause & Resolution */}
              <div className="mt-3 grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                <div className="rounded-lg bg-slate-950/60 p-3 border border-slate-800">
                  <span className="text-rose-400 font-semibold block mb-0.5">Root Cause:</span>
                  <p className="text-slate-300">{item.rootCauseExtracted}</p>
                </div>
                <div className="rounded-lg bg-slate-950/60 p-3 border border-slate-800">
                  <span className="text-emerald-400 font-semibold block mb-0.5">Captured Resolution:</span>
                  <p className="text-slate-300">{item.resolutionCaptured}</p>
                </div>
              </div>

              {/* Actionable Followups */}
              {item.actionableFollowUps && item.actionableFollowUps.length > 0 && (
                <div className="mt-3 text-xs text-slate-400">
                  <span className="font-semibold text-slate-300 block mb-1">Prevention Follow-Ups:</span>
                  <ul className="list-disc list-inside space-y-0.5">
                    {item.actionableFollowUps.map((fu, i) => (
                      <li key={i}>{fu}</li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Tags & Action Buttons */}
              <div className="mt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-t border-slate-800/80 pt-3">
                <div className="flex flex-wrap gap-1.5">
                  {item.tags.map((t) => (
                    <span
                      key={t}
                      className="rounded-md border border-slate-800 bg-slate-850 px-2 py-0.5 text-[10px] text-slate-400 font-mono"
                    >
                      #{t}
                    </span>
                  ))}
                </div>

                <div className="flex items-center gap-2 self-end sm:self-auto">
                  <button
                    onClick={() => navigate(`/incidents/${item.sourceIncidentId}`)}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-medium text-slate-300 hover:bg-slate-750"
                  >
                    <span>View Source Incident</span>
                    <ExternalLink size={12} />
                  </button>

                  {isPending && (
                    <button
                      onClick={() => handleApprove(item.id)}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-emerald-500 shadow-md shadow-emerald-600/20"
                    >
                      <CheckCircle2 size={13} />
                      <span>Approve Learning</span>
                    </button>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* SECTION: AI ASSISTANCE & COPILOT (Grounded in Organizational Memory) */}
      <div id="ai-assistance-copilot" className="pt-4 border-t border-slate-800/80">
        <AIAssistancePanel
          onSelectIncidentsForTraining={(incidentIds) => {
            setTrainerIncidentIds(incidentIds);
          }}
        />
      </div>

      {/* SECTION: TRAIN MODEL WITH RELATED INCIDENTS */}
      <div className="pt-2">
        <ModelTrainerPanel selectedIncidentIds={trainerIncidentIds} />
      </div>
    </div>
  );
};

