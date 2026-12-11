import React, { useState, useEffect } from 'react';
import apiClient from '../api/client';
import { Claim, ApiResponse, PagedResponse } from '../types';
import { EmptyState } from '../components/EmptyState';
import { ShieldCheck, CheckCircle, XCircle, Clock, User, FileText, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

export const ClaimsPage: React.FC = () => {
  const [tab, setTab] = useState<'received' | 'my-claims'>('received');
  const [claims, setClaims] = useState<Claim[]>([]);
  const [loading, setLoading] = useState(true);
  const [reviewModalOpen, setReviewModalOpen] = useState(false);
  const [selectedClaim, setSelectedClaim] = useState<Claim | null>(null);
  const [reviewStatus, setReviewStatus] = useState<'APPROVED' | 'REJECTED'>('APPROVED');
  const [reviewNotes, setReviewNotes] = useState('');
  const [isSubmittingReview, setIsSubmittingReview] = useState(false);

  const fetchClaims = async () => {
    setLoading(true);
    try {
      const endpoint = tab === 'received' ? '/claims/received' : '/claims/my-claims';
      const res = await apiClient.get<ApiResponse<PagedResponse<Claim>>>(endpoint);
      if (res.data.success && res.data.data?.content) {
        setClaims(res.data.data.content);
      }
    } catch (err) {
      console.error('Failed to load claims:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchClaims();
  }, [tab]);

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedClaim) return;
    setIsSubmittingReview(true);

    try {
      await apiClient.post(`/claims/${selectedClaim.id}/review`, {
        status: reviewStatus,
        reviewNotes: reviewNotes.trim(),
      });
      setReviewModalOpen(false);
      fetchClaims();
    } catch (err) {
      console.error('Failed to process review:', err);
    } finally {
      setIsSubmittingReview(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="space-y-2">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
          Ownership Claims Center
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
          Verify and manage item ownership proof submissions
        </p>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-200 dark:border-slate-800">
        <button
          onClick={() => setTab('received')}
          className={`pb-3 px-4 text-xs font-bold border-b-2 transition-colors ${
            tab === 'received'
              ? 'border-brand-600 text-brand-600 dark:text-brand-400'
              : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-300'
          }`}
        >
          Claims on My Reports
        </button>
        <button
          onClick={() => setTab('my-claims')}
          className={`pb-3 px-4 text-xs font-bold border-b-2 transition-colors ${
            tab === 'my-claims'
              ? 'border-brand-600 text-brand-600 dark:text-brand-400'
              : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-300'
          }`}
        >
          Claims I've Submitted
        </button>
      </div>

      {/* Claims List */}
      {loading ? (
        <div className="space-y-4">
          {[1, 2].map((i) => (
            <div key={i} className="h-40 rounded-2xl bg-slate-100 dark:bg-slate-800 animate-pulse" />
          ))}
        </div>
      ) : claims.length === 0 ? (
        <EmptyState
          icon={<ShieldCheck className="w-8 h-8 text-emerald-500" />}
          title={tab === 'received' ? 'No claims received yet' : 'You have not submitted any claims'}
          description="Claims submitted on reported found items will appear here for review."
        />
      ) : (
        <div className="space-y-4">
          {claims.map((claim) => (
            <div
              key={claim.id}
              className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <span className="font-bold text-sm text-slate-900 dark:text-white">
                    {claim.itemName}
                  </span>
                  <Link
                    to={`/items/${claim.itemId}`}
                    className="text-xs text-brand-600 dark:text-brand-400 hover:underline flex items-center gap-0.5"
                  >
                    View Item <ArrowRight className="w-3 h-3" />
                  </Link>
                </div>

                <span
                  className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                    claim.status === 'APPROVED'
                      ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400'
                      : claim.status === 'REJECTED'
                      ? 'bg-rose-100 dark:bg-rose-950/60 text-rose-700 dark:text-rose-400'
                      : 'bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-400'
                  }`}
                >
                  {claim.status}
                </span>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 space-y-2 text-xs">
                <div>
                  <span className="font-semibold text-slate-700 dark:text-slate-300">
                    Claimant:
                  </span>{' '}
                  {claim.claimant?.fullName} ({claim.claimant?.department})
                </div>
                <div>
                  <span className="font-semibold text-slate-700 dark:text-slate-300">
                    Proof Provided:
                  </span>{' '}
                  <span className="text-slate-600 dark:text-slate-300 leading-relaxed">
                    {claim.proofDescription}
                  </span>
                </div>
                {claim.verificationDetails && (
                  <div>
                    <span className="font-semibold text-slate-700 dark:text-slate-300">
                      Handover / Contact Notes:
                    </span>{' '}
                    {claim.verificationDetails}
                  </div>
                )}
                {claim.reviewNotes && (
                  <div className="pt-2 border-t border-slate-200/60 dark:border-slate-700/60">
                    <span className="font-semibold text-slate-700 dark:text-slate-300">
                      Reviewer Feedback:
                    </span>{' '}
                    {claim.reviewNotes}
                  </div>
                )}
              </div>

              {tab === 'received' && claim.status === 'PENDING' && (
                <div className="flex justify-end gap-2 pt-2">
                  <button
                    onClick={() => {
                      setSelectedClaim(claim);
                      setReviewStatus('REJECTED');
                      setReviewModalOpen(true);
                    }}
                    className="px-3.5 py-1.5 rounded-xl border border-red-200 dark:border-red-900 text-xs font-semibold text-red-600 hover:bg-red-50 dark:hover:bg-red-950/20"
                  >
                    Reject Claim
                  </button>
                  <button
                    onClick={() => {
                      setSelectedClaim(claim);
                      setReviewStatus('APPROVED');
                      setReviewModalOpen(true);
                    }}
                    className="px-4 py-1.5 rounded-xl text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 shadow-sm"
                  >
                    Approve Claim
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Review Confirmation Modal */}
      {reviewModalOpen && selectedClaim && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm animate-fade-in">
          <div className="w-full max-w-md rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-4 shadow-2xl">
            <h3 className="font-bold text-base text-slate-900 dark:text-white">
              {reviewStatus === 'APPROVED' ? 'Approve Ownership Claim' : 'Reject Ownership Claim'}
            </h3>
            <p className="text-xs text-slate-500">
              Item: {selectedClaim.itemName} by {selectedClaim.claimant?.fullName}
            </p>

            <form onSubmit={handleReviewSubmit} className="space-y-3">
              <div>
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Notes for Claimant (Handover instructions or reason)
                </label>
                <textarea
                  rows={3}
                  value={reviewNotes}
                  onChange={(e) => setReviewNotes(e.target.value)}
                  placeholder={
                    reviewStatus === 'APPROVED'
                      ? 'e.g. Please meet me at Central Library 2nd floor desk today at 2 PM.'
                      : 'e.g. The provided serial number or description does not match.'
                  }
                  className="w-full text-xs p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setReviewModalOpen(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-500"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmittingReview}
                  className={`px-4 py-2 rounded-xl text-xs font-bold text-white ${
                    reviewStatus === 'APPROVED' ? 'bg-emerald-600 hover:bg-emerald-700' : 'bg-red-600 hover:bg-red-700'
                  }`}
                >
                  {isSubmittingReview ? 'Processing...' : `Confirm ${reviewStatus}`}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
