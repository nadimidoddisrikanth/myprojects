import React, { useState } from 'react';
import { Sparkles, BrainCircuit, CheckCircle2, ShieldCheck, Tag, AlertCircle } from 'lucide-react';
import { Modal } from '../common/Modal';
import { Incident } from '../../types';

interface ResolveIncidentModalProps {
  isOpen: boolean;
  onClose: () => void;
  incident: Incident;
  onConfirmResolve: (data: {
    keyLearning: string;
    rootCause: string;
    resolution: string;
    preventionMeasures: string;
    tags: string[];
  }) => void;
}

export const ResolveIncidentModal: React.FC<ResolveIncidentModalProps> = ({
  isOpen,
  onClose,
  incident,
  onConfirmResolve
}) => {
  const [rootCause, setRootCause] = useState(
    incident.aiAnalysis?.potentialRootCause ||
      'HikariCP database connection pool exhaustion under sudden traffic surge (50/50 connections saturated).'
  );
  const [resolution, setResolution] = useState(
    incident.aiAnalysis?.recommendedResolution.summary ||
      'Dynamically patched ConfigMap DB_POOL_MAX_SIZE from 50 to 100 connections and executed zero-downtime rolling restart of payment pods.'
  );
  const [keyLearning, setKeyLearning] = useState(
    'Restarting payment workers alone does not resolve connection pool exhaustion. Increasing pool capacity before restart reduced recurrence by 84%.'
  );
  const [preventionMeasures, setPreventionMeasures] = useState(
    'Added Prometheus alert at 75% connection pool saturation; updated Runbook RB-021; configured connection auto-reconnect grace period.'
  );
  const [tagInput, setTagInput] = useState('');
  const [tags, setTags] = useState<string[]>(['Database', 'HikariCP', 'Connection Pool', 'Payments']);

  const handleAddTag = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && tagInput.trim()) {
      e.preventDefault();
      if (!tags.includes(tagInput.trim())) {
        setTags([...tags, tagInput.trim()]);
      }
      setTagInput('');
    }
  };

  const handleRemoveTag = (tagToRemove: string) => {
    setTags(tags.filter((t) => t !== tagToRemove));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onConfirmResolve({
      rootCause,
      resolution,
      keyLearning,
      preventionMeasures,
      tags
    });
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`Resolve ${incident.id} & Store Organizational Memory`}
      subtitle="Turn this incident's resolution into permanent intelligence for future responders"
      maxWidth="3xl"
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Core USP Callout */}
        <div className="rounded-xl border border-indigo-500/30 bg-gradient-to-r from-indigo-950/60 to-purple-950/40 p-3.5 flex items-start gap-3">
          <div className="rounded-lg bg-indigo-500/20 p-2 text-indigo-300">
            <Sparkles size={18} />
          </div>
          <div>
            <h4 className="text-xs font-bold text-white uppercase tracking-wider">
              Continuous Organizational Memory
            </h4>
            <p className="mt-0.5 text-xs text-indigo-200/90 leading-relaxed">
              When you resolve this incident, RecallOps AI indexes these insights into Organizational Memory.
              Future engineers encountering similar anomalies will immediately receive this verified resolution.
            </p>
          </div>
        </div>

        {/* Root Cause Field */}
        <div>
          <label className="block text-xs font-semibold text-slate-300">
            Identified Root Cause <span className="text-rose-400">*</span>
          </label>
          <textarea
            rows={2}
            value={rootCause}
            onChange={(e) => setRootCause(e.target.value)}
            required
            className="mt-1.5 w-full rounded-xl border border-slate-800 bg-slate-950 px-3.5 py-2.5 text-xs text-slate-200 placeholder-slate-400 focus:border-indigo-500 focus:outline-none"
          />
        </div>

        {/* Resolution Captured Field */}
        <div>
          <label className="block text-xs font-semibold text-slate-300">
            Successful Resolution Applied <span className="text-rose-400">*</span>
          </label>
          <textarea
            rows={2}
            value={resolution}
            onChange={(e) => setResolution(e.target.value)}
            required
            className="mt-1.5 w-full rounded-xl border border-slate-800 bg-slate-950 px-3.5 py-2.5 text-xs text-slate-200 placeholder-slate-400 focus:border-indigo-500 focus:outline-none"
          />
        </div>

        {/* Key Learning Field */}
        <div>
          <label className="block text-xs font-semibold text-indigo-300">
            Key Lesson Learned (Core Organizational Memory) <span className="text-rose-400">*</span>
          </label>
          <textarea
            rows={2}
            value={keyLearning}
            onChange={(e) => setKeyLearning(e.target.value)}
            required
            placeholder="What should future responders know immediately when seeing this again?"
            className="mt-1.5 w-full rounded-xl border border-indigo-500/30 bg-slate-950 px-3.5 py-2.5 text-xs text-slate-200 placeholder-slate-400 focus:border-indigo-500 focus:outline-none"
          />
        </div>

        {/* Prevention Measures */}
        <div>
          <label className="block text-xs font-semibold text-slate-300">
            Actionable Prevention Measures & Follow-ups
          </label>
          <textarea
            rows={2}
            value={preventionMeasures}
            onChange={(e) => setPreventionMeasures(e.target.value)}
            placeholder="e.g. Semicolon-separated checklist items for post-incident review"
            className="mt-1.5 w-full rounded-xl border border-slate-800 bg-slate-950 px-3.5 py-2.5 text-xs text-slate-200 placeholder-slate-400 focus:border-indigo-500 focus:outline-none"
          />
        </div>

        {/* Semantic Tags */}
        <div>
          <label className="block text-xs font-semibold text-slate-300 mb-1">
            Knowledge Tags (Vector Recall Keywords)
          </label>
          <div className="flex flex-wrap gap-1.5 mb-2">
            {tags.map((t) => (
              <span
                key={t}
                className="inline-flex items-center gap-1 rounded-md border border-indigo-500/30 bg-indigo-500/10 px-2 py-0.5 text-xs font-medium text-indigo-300"
              >
                <span>{t}</span>
                <button
                  type="button"
                  onClick={() => handleRemoveTag(t)}
                  className="text-indigo-400 hover:text-white"
                >
                  &times;
                </button>
              </span>
            ))}
          </div>
          <div className="flex items-center gap-2">
            <input
              type="text"
              value={tagInput}
              onChange={(e) => setTagInput(e.target.value)}
              onKeyDown={handleAddTag}
              placeholder="Type tag and press Enter..."
              className="w-full rounded-lg border border-slate-800 bg-slate-950 px-3 py-1.5 text-xs text-white placeholder-slate-400 focus:border-indigo-500 focus:outline-none"
            />
          </div>
        </div>

        {/* Modal Buttons */}
        <div className="flex items-center justify-end gap-3 border-t border-slate-800 pt-4">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-slate-700 bg-slate-800 px-4 py-2 text-xs font-medium text-slate-300 hover:bg-slate-750 transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="flex items-center gap-2 rounded-lg bg-gradient-to-r from-emerald-600 to-indigo-600 px-5 py-2 text-xs font-bold text-white shadow-lg shadow-emerald-500/20 hover:from-emerald-500 hover:to-indigo-500 transition-all"
          >
            <CheckCircle2 size={15} />
            <span>Resolve & Save to Memory</span>
          </button>
        </div>
      </form>
    </Modal>
  );
};
