import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  BrainCircuit,
  Zap,
  ArrowRight,
  ExternalLink,
  BookOpen,
  CheckCircle2,
  Calendar,
  Layers
} from 'lucide-react';
import { SimilarIncidentMatch } from '../../types';
import { formatRelativeTime } from '../../utils/formatters';

interface SimilarIncidentsListProps {
  similarIncidents: SimilarIncidentMatch[];
  onSelectRunbook?: (runbookId: string) => void;
}

export const SimilarIncidentsList: React.FC<SimilarIncidentsListProps> = ({
  similarIncidents,
  onSelectRunbook
}) => {
  const navigate = useNavigate();

  if (!similarIncidents || similarIncidents.length === 0) {
    return (
      <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-6 text-center text-slate-400">
        No similar incidents recalled yet.
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-slate-800/80 bg-slate-900/60 p-5 sm:p-6 backdrop-blur-md">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800/80 pb-3">
        <div className="flex items-center gap-2.5">
          <div className="rounded-lg bg-purple-500/10 p-2 text-purple-400 border border-purple-500/20">
            <BrainCircuit size={18} />
          </div>
          <div>
            <h3 className="text-base font-bold text-white">Similar Past Incidents Recalled</h3>
            <p className="text-xs text-slate-400">
              Correlated from Organizational Incident Memory
            </p>
          </div>
        </div>

        <span className="text-xs text-purple-300 font-semibold bg-purple-500/10 px-2.5 py-1 rounded-lg border border-purple-500/20 self-start sm:self-auto">
          {similarIncidents.length} Verified Historical Post-Mortems
        </span>
      </div>

      <div className="mt-4 space-y-3.5">
        {similarIncidents.map((item) => (
          <div
            key={item.id}
            className="group rounded-xl border border-slate-800 bg-slate-850/60 p-4 hover:border-indigo-500/40 hover:bg-slate-800/40 transition-all"
          >
            {/* Header: ID, Title, Similarity score */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <span className="font-mono text-sm font-bold text-indigo-400">{item.incidentId}</span>
                <h4 className="text-sm font-semibold text-white">{item.title}</h4>
              </div>

              <div className="flex items-center gap-3">
                <div className="flex items-center gap-1.5 rounded-lg bg-emerald-500/10 px-2.5 py-1 text-xs font-bold text-emerald-400 border border-emerald-500/20">
                  <Zap size={13} />
                  <span>{Math.round(item.similarityScore * 100)}% Similarity</span>
                </div>
                <span className="text-[11px] text-slate-400 flex items-center gap-1">
                  <Calendar size={12} />
                  {formatRelativeTime(item.resolvedAt)}
                </span>
              </div>
            </div>

            {/* Root Cause & Resolution Cards */}
            <div className="mt-3 grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
              <div className="rounded-lg bg-slate-900/80 p-3 border border-slate-800">
                <span className="font-semibold text-rose-400 block mb-1">Root Cause</span>
                <p className="text-slate-300 leading-relaxed">{item.rootCause}</p>
              </div>

              <div className="rounded-lg bg-slate-900/80 p-3 border border-slate-800">
                <span className="font-semibold text-emerald-400 block mb-1">Verified Resolution</span>
                <p className="text-slate-300 leading-relaxed">{item.resolution}</p>
              </div>
            </div>

            {/* Relevance explanation & Action buttons */}
            <div className="mt-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-t border-slate-800/60 pt-3">
              <p className="text-[11px] text-slate-400 italic">
                &ldquo;{item.relevanceExplanation}&rdquo;
              </p>

              <div className="flex items-center gap-2 self-end sm:self-auto">
                <button
                  onClick={() => navigate('/memory')}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-medium text-slate-300 hover:bg-slate-750 transition-colors"
                >
                  <Layers size={13} className="text-purple-400" />
                  <span>View Memory</span>
                </button>
                {item.runbookId && (
                  <button
                    onClick={() => {
                      if (onSelectRunbook) {
                        onSelectRunbook(item.runbookId!);
                      } else {
                        navigate(`/runbooks/${item.runbookId}`);
                      }
                    }}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600/20 text-indigo-300 border border-indigo-500/30 px-3 py-1.5 text-xs font-semibold hover:bg-indigo-600/30 transition-colors"
                  >
                    <BookOpen size={13} />
                    <span>Runbook {item.runbookId}</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
