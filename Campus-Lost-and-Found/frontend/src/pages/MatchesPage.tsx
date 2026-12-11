import React, { useState, useEffect } from 'react';
import apiClient from '../api/client';
import { Match, ApiResponse, PagedResponse } from '../types';
import { MatchCard } from '../components/MatchCard';
import { SafeContactModal } from '../components/SafeContactModal';
import { EmptyState } from '../components/EmptyState';
import { Sparkles, Info } from 'lucide-react';

export const MatchesPage: React.FC = () => {
  const [matches, setMatches] = useState<Match[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedMatch, setSelectedMatch] = useState<Match | null>(null);

  const fetchMatches = async () => {
    setLoading(true);
    try {
      const res = await apiClient.get<ApiResponse<PagedResponse<Match>>>('/matches?size=20');
      if (res.data.success && res.data.data?.content) {
        setMatches(res.data.data.content);
      }
    } catch (err) {
      console.error('Failed to load matches:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMatches();
  }, []);

  const handleReject = async (matchId: number) => {
    try {
      await apiClient.post(`/matches/${matchId}/reject`);
      fetchMatches();
    } catch (err) {
      console.error('Failed to reject match:', err);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="space-y-2">
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-xl bg-amber-500/10 text-amber-500">
            <Sparkles className="w-5 h-5" />
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Potential Item Matches
          </h1>
        </div>
        <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
          The matching engine scores items by category, location similarity, name, color, and date proximity.
        </p>
      </div>

      {/* Info Notice */}
      <div className="p-4 rounded-2xl bg-amber-50/60 dark:bg-amber-950/20 border border-amber-200/80 dark:border-amber-900/40 text-xs text-amber-800 dark:text-amber-300 flex items-start gap-3">
        <Info className="w-4 h-4 text-amber-600 dark:text-amber-400 mt-0.5 shrink-0" />
        <span className="leading-relaxed">
          Matches identify potential similarities and do not constitute legal proof of ownership. Please verify distinguishing features via the Safe Contact channel.
        </span>
      </div>

      {/* Matches List */}
      {loading ? (
        <div className="space-y-4">
          {[1, 2].map((i) => (
            <div key={i} className="h-64 rounded-2xl bg-slate-100 dark:bg-slate-800 animate-pulse" />
          ))}
        </div>
      ) : matches.length === 0 ? (
        <EmptyState
          icon={<Sparkles className="w-8 h-8 text-amber-500" />}
          title="No potential matches detected yet"
          description="When another user reports an item matching your reported criteria, it will show up here automatically."
          actionText="Browse All Items"
          actionLink="/items"
        />
      ) : (
        <div className="space-y-6">
          {matches.map((match) => (
            <MatchCard
              key={match.id}
              match={match}
              onContact={(m) => setSelectedMatch(m)}
              onReject={handleReject}
            />
          ))}
        </div>
      )}

      {/* Safe Contact Modal */}
      <SafeContactModal
        match={selectedMatch}
        onClose={() => setSelectedMatch(null)}
      />
    </div>
  );
};
