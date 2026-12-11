import React, { useState } from 'react';
import {
  Clock,
  Send,
  User,
  BrainCircuit,
  AlertTriangle,
  BookOpen,
  CheckCircle2,
  Sparkles,
  MessageSquare
} from 'lucide-react';
import { IncidentTimelineEvent } from '../../types';
import { formatRelativeTime } from '../../utils/formatters';

interface IncidentTimelineProps {
  timeline: IncidentTimelineEvent[];
  onAddNote: (note: string) => void;
}

export const IncidentTimeline: React.FC<IncidentTimelineProps> = ({ timeline, onAddNote }) => {
  const [note, setNote] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!note.trim()) return;
    onAddNote(note);
    setNote('');
  };

  const getEventIcon = (type: IncidentTimelineEvent['type']) => {
    switch (type) {
      case 'alert':
        return <AlertTriangle size={13} className="text-rose-400" />;
      case 'ai_analysis':
        return <BrainCircuit size={13} className="text-purple-400" />;
      case 'runbook_exec':
        return <BookOpen size={13} className="text-indigo-400" />;
      case 'resolution':
        return <CheckCircle2 size={13} className="text-emerald-400" />;
      case 'learning_saved':
        return <Sparkles size={13} className="text-amber-400" />;
      default:
        return <MessageSquare size={13} className="text-cyan-400" />;
    }
  };

  return (
    <div className="rounded-2xl border border-slate-800/80 bg-slate-900/60 p-5 sm:p-6 backdrop-blur-md">
      <div className="flex items-center justify-between border-b border-slate-800/80 pb-3">
        <div className="flex items-center gap-2">
          <Clock size={16} className="text-indigo-400" />
          <h3 className="text-base font-bold text-white">Incident Timeline & Actions</h3>
        </div>
        <span className="text-xs text-slate-400">{timeline.length} Recorded Events</span>
      </div>

      {/* Add note input form */}
      <form onSubmit={handleSubmit} className="mt-4 flex gap-2">
        <input
          type="text"
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="Add an investigation note, status change, or mitigation comment..."
          className="flex-1 rounded-xl border border-slate-800 bg-slate-950 px-3.5 py-2 text-xs text-white placeholder-slate-400 focus:border-indigo-500 focus:outline-none"
        />
        <button
          type="submit"
          className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-500 transition-colors"
        >
          <Send size={13} />
          <span>Post Note</span>
        </button>
      </form>

      {/* Events timeline tree */}
      <div className="mt-6 space-y-4">
        {timeline.map((evt, idx) => (
          <div key={evt.id || idx} className="relative flex items-start gap-3">
            {idx < timeline.length - 1 && (
              <div className="absolute left-3.5 top-7 bottom-0 w-px bg-slate-800" />
            )}
            <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-slate-800 bg-slate-850 z-10">
              {getEventIcon(evt.type)}
            </div>
            <div className="min-w-0 flex-1 rounded-xl border border-slate-800/60 bg-slate-850/40 p-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold text-white">{evt.title}</span>
                  {evt.isAiGenerated && (
                    <span className="rounded bg-purple-500/20 px-1.5 py-0.2 text-[9px] font-bold text-purple-300 border border-purple-500/30">
                      AI RECALL
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-2 text-[10px] text-slate-400 font-mono">
                  <span>{evt.actor}</span>
                  <span>•</span>
                  <span>{formatRelativeTime(evt.timestamp)}</span>
                </div>
              </div>
              <p className="mt-1 text-xs text-slate-300 leading-relaxed">{evt.description}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
