import React from 'react';
import { Match } from '../types';
import { Check, X, Sparkles, MessageSquare, ExternalLink, ThumbsDown, Shield } from 'lucide-react';
import { Link } from 'react-router-dom';

interface MatchCardProps {
  match: Match;
  onContact: (match: Match) => void;
  onReject: (matchId: number) => void;
  onAccept?: (matchId: number) => void;
}

export const MatchCard: React.FC<MatchCardProps> = ({ match, onContact, onReject, onAccept }) => {
  const { lostItem, foundItem, matchScore, matchLevel, matchingFactors, differentFactors, status } = match;

  const scoreBadgeColor =
    matchScore >= 80
      ? 'bg-emerald-500 text-white'
      : matchScore >= 60
      ? 'bg-amber-500 text-white'
      : 'bg-blue-500 text-white';

  return (
    <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden p-5 sm:p-6 space-y-6">
      {/* Header Match Confidence Banner */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100 dark:border-slate-800">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-xl bg-amber-50 dark:bg-amber-950/50 text-amber-500">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <h4 className="font-bold text-slate-900 dark:text-white text-base">
              Potential Match Found
            </h4>
            <p className="text-xs text-slate-500">
              Confidence level: <span className="font-semibold text-slate-700 dark:text-slate-300">{matchLevel} MATCH</span>
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <span className={`px-3 py-1 rounded-full text-sm font-extrabold tracking-wide shadow-sm ${scoreBadgeColor}`}>
            {matchScore}% Match
          </span>
          {status !== 'PENDING' && (
            <span className="text-xs px-2.5 py-1 rounded-full font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
              {status}
            </span>
          )}
        </div>
      </div>

      {/* Comparison Grid: Lost vs Found */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Left: Lost Item */}
        <div className="p-4 rounded-xl border border-rose-100 dark:border-rose-950/50 bg-rose-50/30 dark:bg-rose-950/10 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold px-2 py-0.5 rounded bg-rose-500 text-white">
              LOST ITEM
            </span>
            <span className="text-xs text-slate-500">
              Reported by {lostItem.reporter?.fullName}
            </span>
          </div>

          <div className="flex gap-3">
            {lostItem.imageUrl && (
              <img
                src={lostItem.imageUrl}
                alt={lostItem.name}
                className="w-16 h-16 rounded-lg object-cover border border-rose-200 dark:border-rose-900 shrink-0"
              />
            )}
            <div className="min-w-0">
              <h5 className="font-semibold text-sm text-slate-900 dark:text-white truncate">
                {lostItem.name}
              </h5>
              <p className="text-xs text-slate-500">
                📍 {lostItem.location?.name}
              </p>
              <p className="text-xs text-slate-500">
                📅 {lostItem.eventDate}
              </p>
            </div>
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-2">
            {lostItem.description}
          </p>
        </div>

        {/* Right: Found Item */}
        <div className="p-4 rounded-xl border border-emerald-100 dark:border-emerald-950/50 bg-emerald-50/30 dark:bg-emerald-950/10 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold px-2 py-0.5 rounded bg-emerald-500 text-white">
              FOUND ITEM
            </span>
            <span className="text-xs text-slate-500">
              Reported by {foundItem.reporter?.fullName}
            </span>
          </div>

          <div className="flex gap-3">
            {foundItem.imageUrl && (
              <img
                src={foundItem.imageUrl}
                alt={foundItem.name}
                className="w-16 h-16 rounded-lg object-cover border border-emerald-200 dark:border-emerald-900 shrink-0"
              />
            )}
            <div className="min-w-0">
              <h5 className="font-semibold text-sm text-slate-900 dark:text-white truncate">
                {foundItem.name}
              </h5>
              <p className="text-xs text-slate-500">
                📍 {foundItem.location?.name}
              </p>
              <p className="text-xs text-slate-500">
                📅 {foundItem.eventDate}
              </p>
            </div>
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-2">
            {foundItem.description}
          </p>
        </div>
      </div>

      {/* Matching Factors & Different Factors Checklist */}
      <div className="space-y-3 pt-2">
        <h5 className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
          Algorithm Factor Breakdown
        </h5>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
          {matchingFactors && matchingFactors.map((factor, idx) => (
            <div key={idx} className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400">
              <Check className="w-4 h-4 shrink-0 text-emerald-500" />
              <span>{factor}</span>
            </div>
          ))}
          {differentFactors && differentFactors.map((factor, idx) => (
            <div key={idx} className="flex items-center gap-2 text-amber-600 dark:text-amber-400">
              <X className="w-4 h-4 shrink-0 text-amber-500" />
              <span>{factor}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Safety Notice */}
      <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-400 flex items-center gap-2">
        <Shield className="w-4 h-4 text-brand-500 shrink-0" />
        <span>Meet in a designated safe campus location (e.g. Central Library reception) and verify ownership before handover.</span>
      </div>

      {/* Action Buttons */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
        <div className="flex items-center gap-2">
          <Link
            to={`/items/${foundItem.id}`}
            className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors flex items-center gap-1.5"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            View Item
          </Link>
          {status === 'PENDING' && (
            <button
              onClick={() => onReject(match.id)}
              className="px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-600 dark:text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/20 transition-colors flex items-center gap-1.5"
            >
              <ThumbsDown className="w-3.5 h-3.5" />
              Not a Match
            </button>
          )}
        </div>

        <button
          onClick={() => onContact(match)}
          className="px-4 py-2 rounded-xl text-xs font-semibold text-white bg-brand-600 hover:bg-brand-700 transition-colors flex items-center gap-2 shadow-sm"
        >
          <MessageSquare className="w-3.5 h-3.5" />
          Contact Reporter
        </button>
      </div>
    </div>
  );
};
