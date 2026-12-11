import React from 'react';
import { useWebSocket } from '../contexts/WebSocketContext';
import { Bell, Sparkles, X, ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export const NotificationToast: React.FC = () => {
  const { latestNotification, dismissToast } = useWebSocket();
  const navigate = useNavigate();

  if (!latestNotification) return null;

  const isMatch = latestNotification.type === 'POTENTIAL_MATCH';

  const handleClick = () => {
    if (isMatch) {
      navigate('/matches');
    } else if (latestNotification.relatedItemId) {
      navigate(`/items/${latestNotification.relatedItemId}`);
    } else {
      navigate('/notifications');
    }
    dismissToast();
  };

  return (
    <div className="fixed bottom-6 right-6 z-50 max-w-sm w-full animate-bounce-in shadow-2xl">
      <div className={`p-4 rounded-2xl border glass flex items-start gap-3 backdrop-blur-xl ${
        isMatch
          ? 'border-amber-400/60 dark:border-amber-500/40 bg-gradient-to-r from-amber-50/90 to-orange-50/90 dark:from-slate-900/90 dark:to-amber-950/40'
          : 'border-brand-300 dark:border-brand-800 bg-white/90 dark:bg-slate-900/90'
      }`}>
        <div className={`p-2.5 rounded-xl shrink-0 ${
          isMatch ? 'bg-amber-500 text-white shadow-md shadow-amber-500/20' : 'bg-brand-500 text-white'
        }`}>
          {isMatch ? <Sparkles className="w-5 h-5 animate-spin" /> : <Bell className="w-5 h-5" />}
        </div>

        <div className="flex-1 min-w-0" onClick={handleClick} role="button">
          <p className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
            {latestNotification.title}
          </p>
          <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 line-clamp-2 leading-relaxed">
            {latestNotification.message}
          </p>
          <div className="mt-2.5 flex items-center gap-1 text-xs font-semibold text-brand-600 dark:text-brand-400 hover:underline">
            <span>{isMatch ? 'Inspect Match' : 'View Details'}</span>
            <ArrowRight className="w-3 h-3" />
          </div>
        </div>

        <button
          onClick={(e) => {
            e.stopPropagation();
            dismissToast();
          }}
          className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-1"
          aria-label="Close"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
