import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import apiClient from '../api/client';
import { Item, Match, ApiResponse } from '../types';
import { useAuth } from '../contexts/AuthContext';
import { SafeContactModal } from '../components/SafeContactModal';
import { ClaimModal } from '../components/ClaimModal';
import { MatchCard } from '../components/MatchCard';
import { 
  MapPin, Calendar, Clock, Tag, Shield, CheckCircle2, 
  MessageSquare, AlertTriangle, Sparkles, ArrowLeft, Flag
} from 'lucide-react';

export const ItemDetailsPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { user, isAuthenticated, isAdmin, isStaff } = useAuth();
  const navigate = useNavigate();

  const [item, setItem] = useState<Item | null>(null);
  const [matches, setMatches] = useState<Match[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedMatch, setSelectedMatch] = useState<Match | null>(null);
  const [claimModalOpen, setClaimModalOpen] = useState(false);
  const [isResolving, setIsResolving] = useState(false);
  const [flagModalOpen, setFlagModalOpen] = useState(false);
  const [flagReason, setFlagReason] = useState('');
  const [flagDetails, setFlagDetails] = useState('');

  const fetchItemData = async () => {
    try {
      const [itemRes, matchesRes] = await Promise.all([
        apiClient.get<ApiResponse<Item>>(`/items/${id}`),
        apiClient.get<ApiResponse<Match[]>>(`/items/${id}/matches`),
      ]);

      if (itemRes.data.success) {
        setItem(itemRes.data.data);
      }
      if (matchesRes.data.success) {
        setMatches(matchesRes.data.data);
      }
    } catch (err) {
      console.error('Failed to load item:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchItemData();
  }, [id]);

  if (loading) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-12 text-center text-slate-400">
        Loading item details...
      </div>
    );
  }

  if (!item) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-12 text-center space-y-4">
        <h2 className="text-xl font-bold">Item Not Found</h2>
        <Link to="/items" className="text-brand-600 hover:underline text-sm">
          Return to directory
        </Link>
      </div>
    );
  }

  const isOwner = user?.id === item.reporter?.id;
  const canResolve = isOwner || isAdmin || isStaff;

  const handleResolve = async () => {
    if (!window.confirm('Are you sure you want to mark this item as resolved?')) return;
    setIsResolving(true);
    try {
      await apiClient.post(`/items/${item.id}/resolve`);
      fetchItemData();
    } catch (err) {
      console.error('Failed to resolve item:', err);
    } finally {
      setIsResolving(false);
    }
  };

  const handleFlagSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiClient.post(`/items/${item.id}/flag`, {
        reportedItemId: item.id,
        reason: flagReason,
        details: flagDetails,
      });
      alert('Report submitted for moderation review.');
      setFlagModalOpen(false);
    } catch (err) {
      console.error('Failed to flag item:', err);
    }
  };

  const isLost = item.itemType === 'LOST';

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <button
        onClick={() => navigate(-1)}
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-900 dark:hover:text-white transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        Back
      </button>

      {/* Main Details Card */}
      <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xl overflow-hidden grid grid-cols-1 md:grid-cols-2 gap-8 p-6 sm:p-8">
        {/* Left: Image Container */}
        <div className="space-y-4">
          <div className="aspect-[4/3] rounded-2xl overflow-hidden bg-slate-100 dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700/80">
            <img
              src={item.imageUrl || (isLost ? 'https://images.unsplash.com/photo-1584438784894-089d6a62b8fa?w=600' : 'https://images.unsplash.com/photo-1544816155-12df9643f363?w=600')}
              alt={item.name}
              className="w-full h-full object-cover"
            />
          </div>

          {/* Safety Card */}
          <div className="p-4 rounded-2xl bg-brand-50/60 dark:bg-brand-950/30 border border-brand-100 dark:border-brand-900/50 space-y-1.5">
            <div className="flex items-center gap-2 text-xs font-bold text-brand-700 dark:text-brand-300">
              <Shield className="w-4 h-4" />
              <span>Campus Safety Notice</span>
            </div>
            <p className="text-[11px] text-brand-600/90 dark:text-brand-400 leading-relaxed">
              Meet in a safe campus location (e.g. Security Office or Library Reception) and verify proof of ownership before handing over.
            </p>
          </div>
        </div>

        {/* Right: Info & Actions */}
        <div className="flex flex-col justify-between space-y-6">
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className={`px-3 py-1 rounded-full text-xs font-extrabold text-white shadow-sm ${
                isLost ? 'bg-rose-500' : 'bg-emerald-500'
              }`}>
                {item.itemType} REPORT
              </span>

              <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                {item.status}
              </span>

              <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-brand-50 dark:bg-brand-950/60 text-brand-600 dark:text-brand-400">
                {item.category?.name}
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              {item.name}
            </h1>

            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 space-y-2 text-xs">
              <div className="flex items-center gap-2 text-slate-700 dark:text-slate-300">
                <MapPin className="w-4 h-4 text-brand-500 shrink-0" />
                <span className="font-semibold">Location:</span> {item.location?.name}
                {item.locationDetails && ` (${item.locationDetails})`}
              </div>
              <div className="flex items-center gap-2 text-slate-700 dark:text-slate-300">
                <Calendar className="w-4 h-4 text-brand-500 shrink-0" />
                <span className="font-semibold">Date Reported:</span> {item.eventDate}
                {item.eventTime && ` • Approx. ${item.eventTime}`}
              </div>
              {item.color && (
                <div className="text-slate-700 dark:text-slate-300">
                  <span className="font-semibold">Color:</span> {item.color}
                </div>
              )}
              {item.brand && (
                <div className="text-slate-700 dark:text-slate-300">
                  <span className="font-semibold">Brand:</span> {item.brand}
                </div>
              )}
            </div>

            <div className="space-y-1.5">
              <h3 className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                Description
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {item.description}
              </p>
            </div>

            {item.identifyingCharacteristics && (
              <div className="space-y-1.5">
                <h3 className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                  Identifying Features
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed bg-slate-50 dark:bg-slate-800/40 p-3 rounded-xl border border-slate-200/60 dark:border-slate-800">
                  {item.identifyingCharacteristics}
                </p>
              </div>
            )}
          </div>

          {/* Action Buttons */}
          <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-3">
            <div className="flex flex-wrap items-center gap-2.5">
              {!isOwner && !isLost && item.status === 'ACTIVE' && (
                <button
                  onClick={() => {
                    if (!isAuthenticated) navigate('/login');
                    else setClaimModalOpen(true);
                  }}
                  className="px-5 py-2.5 rounded-xl text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 shadow-sm transition-colors flex items-center gap-2"
                >
                  <Shield className="w-4 h-4" />
                  Claim Ownership
                </button>
              )}

              {canResolve && item.status !== 'RESOLVED' && (
                <button
                  onClick={handleResolve}
                  disabled={isResolving}
                  className="px-5 py-2.5 rounded-xl text-xs font-bold text-white bg-brand-600 hover:bg-brand-700 shadow-sm transition-colors flex items-center gap-2"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  {isResolving ? 'Resolving...' : 'Mark as Resolved'}
                </button>
              )}

              <button
                onClick={() => setFlagModalOpen(true)}
                className="px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-600 dark:text-slate-400 hover:text-red-500 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors flex items-center gap-1.5"
              >
                <Flag className="w-3.5 h-3.5" />
                Report Suspicious
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Potential Matches Section for this item */}
      {matches.length > 0 && (
        <div className="space-y-4 pt-4">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-amber-500" />
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">
              Potential Matches ({matches.length})
            </h2>
          </div>
          <div className="space-y-4">
            {matches.map((m) => (
              <MatchCard
                key={m.id}
                match={m}
                onContact={(match) => setSelectedMatch(match)}
                onReject={async (matchId) => {
                  await apiClient.post(`/matches/${matchId}/reject`);
                  fetchItemData();
                }}
              />
            ))}
          </div>
        </div>
      )}

      {/* Safe Contact Modal */}
      <SafeContactModal
        match={selectedMatch}
        onClose={() => setSelectedMatch(null)}
      />

      {/* Claim Modal */}
      <ClaimModal
        item={claimModalOpen ? item : null}
        onClose={() => setClaimModalOpen(false)}
        onClaimSuccess={() => {
          alert('Ownership claim submitted. The reporter has been notified.');
          fetchItemData();
        }}
      />

      {/* Flag / Moderation Modal */}
      {flagModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-4 shadow-2xl">
            <h3 className="font-bold text-base text-slate-900 dark:text-white">
              Report Suspicious Item
            </h3>
            <form onSubmit={handleFlagSubmit} className="space-y-3">
              <div>
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Reason</label>
                <input
                  type="text"
                  required
                  value={flagReason}
                  onChange={(e) => setFlagReason(e.target.value)}
                  placeholder="e.g. Fake item, abusive description, wrong information"
                  className="w-full text-xs p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Details</label>
                <textarea
                  rows={3}
                  value={flagDetails}
                  onChange={(e) => setFlagDetails(e.target.value)}
                  placeholder="Describe your concern..."
                  className="w-full text-xs p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setFlagModalOpen(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-500"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl text-xs font-bold text-white bg-rose-600 hover:bg-rose-700"
                >
                  Submit Flag
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
