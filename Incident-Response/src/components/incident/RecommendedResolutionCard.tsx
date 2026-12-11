import React, { useState } from 'react';
import {
  Sparkles,
  Zap,
  CheckCircle2,
  BookOpen,
  ThumbsUp,
  ArrowRight,
  ShieldCheck,
  RotateCcw
} from 'lucide-react';
import { AIAnalysisResult } from '../../types';

interface RecommendedResolutionCardProps {
  analysis?: AIAnalysisResult;
  onApplyResolution: () => void;
  onViewRunbook: (runbookId: string) => void;
}

export const RecommendedResolutionCard: React.FC<RecommendedResolutionCardProps> = ({
  analysis,
  onApplyResolution,
  onViewRunbook
}) => {
  const [markedHelpful, setMarkedHelpful] = useState(false);
  const [isApplying, setIsApplying] = useState(false);
  const [isApplied, setIsApplied] = useState(false);

  if (!analysis) return null;

  const rec = analysis.recommendedResolution;

  const handleApply = () => {
    setIsApplying(true);
    setTimeout(() => {
      setIsApplying(false);
      setIsApplied(true);
      onApplyResolution();
    }, 1000);
  };

  return (
    <div className="relative overflow-hidden rounded-2xl border-2 border-indigo-500/50 bg-gradient-to-br from-indigo-950/40 via-slate-900 to-purple-950/30 p-5 sm:p-6 shadow-2xl shadow-indigo-500/10">
      {/* Glow highlight */}
      <div className="absolute top-0 right-0 h-40 w-40 bg-indigo-500/15 rounded-full blur-2xl pointer-events-none" />

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-indigo-500/20 pb-4">
        <div className="flex items-center gap-2.5">
          <div className="rounded-xl bg-gradient-to-tr from-indigo-500 to-purple-500 p-2 text-white shadow-md shadow-indigo-500/30">
            <Sparkles size={20} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-base font-bold text-white">Recommended Resolution</h3>
              <span className="rounded-full bg-emerald-500/20 px-2 py-0.5 text-[10px] font-bold text-emerald-300 border border-emerald-500/30">
                HIGH CONFIDENCE
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              Synthesized by RecallOps from {analysis.similarIncidents.length} validated organizational memories
            </p>
          </div>
        </div>

        {/* Badges / Metrics: Confidence, Success Rate, Used In */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="rounded-lg bg-slate-850 border border-slate-800 px-3 py-1.5 text-center">
            <span className="block text-[10px] text-slate-400 font-medium">Confidence</span>
            <span className="font-bold text-indigo-400 text-xs">{analysis.confidenceScore}%</span>
          </div>

          <div className="rounded-lg bg-slate-850 border border-slate-800 px-3 py-1.5 text-center">
            <span className="block text-[10px] text-slate-400 font-medium">Historical Success Rate</span>
            <span className="font-bold text-emerald-400 text-xs">{rec.historicalSuccessRate}%</span>
          </div>

          <div className="rounded-lg bg-slate-850 border border-slate-800 px-3 py-1.5 text-center">
            <span className="block text-[10px] text-slate-400 font-medium">Used In</span>
            <span className="font-bold text-white text-xs">{rec.usedInCount} incidents</span>
          </div>
        </div>
      </div>

      {/* Content Body */}
      <div className="mt-4">
        <p className="text-sm font-medium text-slate-200 leading-relaxed">{rec.summary}</p>

        {/* Step list preview */}
        <div className="mt-4 space-y-2">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Automated Remediation Steps
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {rec.steps.map((st, i) => (
              <div
                key={i}
                className="flex items-start gap-2.5 rounded-lg bg-slate-900/80 border border-slate-800 p-2.5 text-xs"
              >
                <div className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-indigo-600/30 text-indigo-300 font-bold text-[10px]">
                  {i + 1}
                </div>
                <span className="text-slate-300">{st}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="mt-6 flex flex-col sm:flex-row items-center justify-between gap-3 border-t border-indigo-500/20 pt-4">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setMarkedHelpful(!markedHelpful)}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-medium transition-colors ${
              markedHelpful
                ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300'
                : 'border-slate-800 bg-slate-900/60 text-slate-400 hover:text-slate-200'
            }`}
          >
            <ThumbsUp size={14} className={markedHelpful ? 'fill-emerald-400' : ''} />
            <span>{markedHelpful ? 'Marked as Helpful' : 'Mark as Helpful'}</span>
          </button>
        </div>

        <div className="flex items-center gap-3 w-full sm:w-auto">
          <button
            onClick={() => onViewRunbook(rec.runbookId)}
            className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 rounded-lg border border-slate-700 bg-slate-800 px-4 py-2 text-xs font-semibold text-slate-200 hover:bg-slate-750 transition-colors"
          >
            <BookOpen size={14} />
            <span>View Runbook ({rec.runbookId})</span>
          </button>

          <button
            onClick={handleApply}
            disabled={isApplying || isApplied}
            className={`flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold text-white shadow-lg transition-all ${
              isApplied
                ? 'bg-emerald-600 hover:bg-emerald-500 shadow-emerald-500/20'
                : 'bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 shadow-indigo-500/25'
            }`}
          >
            {isApplying ? (
              <>
                <RotateCcw size={14} className="animate-spin" />
                <span>Applying Mitigation...</span>
              </>
            ) : isApplied ? (
              <>
                <CheckCircle2 size={14} />
                <span>Mitigation Applied ✓</span>
              </>
            ) : (
              <>
                <Zap size={14} />
                <span>Apply Resolution</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
