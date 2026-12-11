import React, { useState, useEffect } from 'react';
import { Clock, AlertTriangle } from 'lucide-react';
import { formatTime } from '../utils/formatters';

export default function ExpiryCountdown({
  preparedAt,
  effectiveDeadline,
  collectionDeadline,
  compact = false,
  onExpire,
}) {
  const targetTime = effectiveDeadline || collectionDeadline;
  const targetMs = targetTime ? new Date(targetTime).getTime() : 0;

  const [timeLeftMs, setTimeLeftMs] = useState(() => Math.max(0, targetMs - Date.now()));

  useEffect(() => {
    if (!targetMs) return;

    const interval = setInterval(() => {
      const remaining = Math.max(0, targetMs - Date.now());
      setTimeLeftMs(remaining);
      if (remaining <= 0 && onExpire) {
        onExpire();
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [targetMs, onExpire]);

  const isExpired = timeLeftMs <= 0;

  const totalSeconds = Math.floor(timeLeftMs / 1000);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  if (isExpired) {
    return (
      <div className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold bg-red-100 text-red-800 border border-red-200 ${compact ? 'text-[11px]' : ''}`}>
        <AlertTriangle className="w-3.5 h-3.5 text-red-600 flex-shrink-0" />
        <span>Expired — Ordering unavailable</span>
      </div>
    );
  }

  // Warning state if less than 1 hour remaining
  const isUrgent = hours === 0 && minutes < 60;

  if (compact) {
    return (
      <div className={`inline-flex items-center gap-1 text-xs font-medium ${isUrgent ? 'text-amber-700 font-semibold' : 'text-charcoal-light'}`}>
        <Clock className={`w-3.5 h-3.5 ${isUrgent ? 'text-amber-600 animate-pulse' : 'text-primary'}`} />
        <span>
          {hours > 0 ? `${hours}h ${minutes}m left` : `${minutes}m ${seconds}s left`}
        </span>
      </div>
    );
  }

  return (
    <div className={`rounded-lg p-2.5 border ${isUrgent ? 'bg-amber-50/70 border-amber-200 text-amber-900' : 'bg-mint/40 border-primary/20 text-forest'}`}>
      <div className="flex items-center justify-between text-xs">
        {preparedAt && (
          <span className="text-gray-600">
            Prep: <strong>{formatTime(preparedAt)}</strong>
          </span>
        )}
        {targetTime && (
          <span className="text-gray-600">
            Order by: <strong>{formatTime(targetTime)}</strong>
          </span>
        )}
      </div>
      <div className="flex items-center gap-1.5 mt-1 text-xs font-bold">
        <Clock className={`w-3.5 h-3.5 ${isUrgent ? 'text-amber-600 animate-pulse' : 'text-primary'}`} />
        <span>
          Available for {hours}h {minutes}m {seconds}s
        </span>
      </div>
    </div>
  );
}
