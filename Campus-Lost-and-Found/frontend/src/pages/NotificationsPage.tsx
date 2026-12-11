import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import apiClient from '../api/client';
import { Notification, ApiResponse, PagedResponse } from '../types';
import { useWebSocket } from '../contexts/WebSocketContext';
import { EmptyState } from '../components/EmptyState';
import { Bell, Sparkles, CheckCheck, Shield, MessageSquare, ArrowRight } from 'lucide-react';

export const NotificationsPage: React.FC = () => {
  const navigate = useNavigate();
  const { markAsRead, markAllAsRead } = useWebSocket();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchNotifications = async () => {
    setLoading(true);
    try {
      const res = await apiClient.get<ApiResponse<PagedResponse<Notification>>>('/notifications?size=30');
      if (res.data.success && res.data.data?.content) {
        setNotifications(res.data.data.content);
      }
    } catch (err) {
      console.error('Failed to load notifications:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, []);

  const handleItemClick = (notif: Notification) => {
    markAsRead(notif.id);
    if (notif.type === 'POTENTIAL_MATCH' && notif.relatedMatchId) {
      navigate('/matches');
    } else if (notif.relatedItemId) {
      navigate(`/items/${notif.relatedItemId}`);
    }
  };

  const handleMarkAll = async () => {
    await markAllAsRead();
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Notification Center
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Real-time updates regarding potential item matches, claim reviews, and admin approvals
          </p>
        </div>

        {notifications.some((n) => !n.isRead) && (
          <button
            onClick={handleMarkAll}
            className="px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-brand-600 dark:text-brand-400 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors flex items-center gap-1.5"
          >
            <CheckCheck className="w-4 h-4" />
            Mark all as read
          </button>
        )}
      </div>

      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-20 rounded-2xl bg-slate-100 dark:bg-slate-800 animate-pulse" />
          ))}
        </div>
      ) : notifications.length === 0 ? (
        <EmptyState
          icon={<Bell className="w-8 h-8 text-slate-400" />}
          title="No notifications yet"
          description="When matches or updates occur on your reports, notifications will be delivered instantly."
        />
      ) : (
        <div className="space-y-3">
          {notifications.map((notif) => {
            const isMatch = notif.type === 'POTENTIAL_MATCH';
            return (
              <div
                key={notif.id}
                onClick={() => handleItemClick(notif)}
                className={`p-4 sm:p-5 rounded-2xl border transition-all cursor-pointer flex items-start gap-3.5 ${
                  !notif.isRead
                    ? 'bg-brand-50/40 dark:bg-brand-950/20 border-brand-200 dark:border-brand-900 shadow-sm'
                    : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-slate-300'
                }`}
              >
                <div className={`p-2 rounded-xl shrink-0 mt-0.5 ${
                  isMatch ? 'bg-amber-100 dark:bg-amber-950/60 text-amber-500' : 'bg-brand-100 dark:bg-brand-950/60 text-brand-600'
                }`}>
                  {isMatch ? <Sparkles className="w-5 h-5" /> : <Bell className="w-5 h-5" />}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <h4 className={`text-xs sm:text-sm font-bold ${
                      !notif.isRead ? 'text-brand-600 dark:text-brand-400' : 'text-slate-900 dark:text-white'
                    }`}>
                      {notif.title}
                    </h4>
                    <span className="text-[10px] text-slate-400 shrink-0">
                      {new Date(notif.createdAt).toLocaleDateString()} • {new Date(notif.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>

                  <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 leading-relaxed">
                    {notif.message}
                  </p>

                  <div className="mt-2.5 flex items-center gap-1 text-xs font-semibold text-brand-600 dark:text-brand-400 hover:underline">
                    <span>{isMatch ? 'Inspect Potential Match' : 'View Report'}</span>
                    <ArrowRight className="w-3 h-3" />
                  </div>
                </div>

                {!notif.isRead && (
                  <span className="w-2.5 h-2.5 rounded-full bg-brand-500 shrink-0 mt-1.5" />
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
