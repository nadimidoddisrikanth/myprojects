import React, { useState } from 'react';
import { AlertCircle, X, ShieldAlert } from 'lucide-react';
import { api } from '../services/api';

export default function ReportModal({ listing, onClose, onSuccess }) {
  const [reason, setReason] = useState('Quality or freshness concern');
  const [details, setDetails] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  if (!listing) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');

    try {
      await api.food.reportUnsafe(listing.id, { reason, details });
      if (onSuccess) onSuccess();
      onClose();
    } catch (err) {
      setError(err.message || 'Failed to submit report');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-fade-in">
      <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-gray-100">
        <div className="flex items-center justify-between pb-4 border-b border-gray-100">
          <div className="flex items-center gap-2.5 text-red-600">
            <ShieldAlert className="w-5 h-5" />
            <h3 className="font-bold text-lg text-charcoal">Report Food Safety Concern</h3>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-full text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          <div className="p-3 bg-red-50 rounded-xl text-xs text-red-800 flex items-start gap-2">
            <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5 text-red-600" />
            <div>
              Reporting <strong>{listing.name}</strong> from {listing.restaurant?.name}. Our food safety team
              investigates all reports and can immediately take down questionable listings.
            </div>
          </div>

          {error && (
            <div className="p-3 rounded-lg bg-red-100 text-red-700 text-xs">
              {error}
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-charcoal mb-1">
              Select Reason
            </label>
            <select
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className="w-full text-sm rounded-xl border border-gray-300 p-2.5 focus:border-primary focus:ring-1 focus:ring-primary outline-none"
            >
              <option value="Quality or freshness concern">Quality or freshness concern</option>
              <option value="Food appears spoiled or unsafe">Food appears spoiled or unsafe</option>
              <option value="Exceeded safe holding time">Exceeded safe holding time</option>
              <option value="Incorrect or missing allergen information">Incorrect or missing allergen information</option>
              <option value="Misleading food description">Misleading food description</option>
              <option value="Other food safety violation">Other food safety violation</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-charcoal mb-1">
              Additional Details (Optional)
            </label>
            <textarea
              rows={3}
              value={details}
              onChange={(e) => setDetails(e.target.value)}
              placeholder="Describe what you observed regarding the food or packaging..."
              className="w-full text-sm rounded-xl border border-gray-300 p-2.5 focus:border-primary focus:ring-1 focus:ring-primary outline-none resize-none"
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-bold text-gray-600 hover:bg-gray-100 rounded-xl transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-5 py-2 text-xs font-bold text-white bg-red-600 hover:bg-red-700 rounded-xl transition-colors disabled:opacity-50"
            >
              {submitting ? 'Submitting...' : 'Submit Safety Report'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
