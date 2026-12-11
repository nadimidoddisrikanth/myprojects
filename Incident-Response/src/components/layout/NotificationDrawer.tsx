import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  X,
  Bell,
  CheckCheck,
  AlertTriangle,
  BrainCircuit,
  BookOpen,
  CheckCircle2,
  Sparkles,
  ExternalLink
} from 'lucide-react';
import { useNotifications } from '../../context/NotificationContext';
import { NotificationItem } from '../../types';

interface NotificationDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

export const NotificationDrawer: React.FC<NotificationDrawerProps> = ({ isOpen, onClose }) => {
  const { notifications, unreadCount, markAsRead, markAllAsRead, clearAll } = useNotifications();
  const [filter, setFilter] = useState<'all' | 'unread'>('all');
  const navigate = useNavigate();

  if (!isOpen) return null;

  const filtered = filter === 'unread' ? notifications.filter((n) => !n.read) : notifications;

  const handleClickItem = (item: NotificationItem) => {
    markAsRead(item.id);
    if (item.link) {
      navigate(item.link);
      onClose();
    }
  };

  const getIcon = (type: NotificationItem['type']) => {
    switch (type) {
      case 'critical_incident':
        return <AlertTriangle size={15} className="text-rose-400" />;
      case 'ai_match':
        return <BrainCircuit size={15} className="text-purple-400" />;
      case 'runbook_recommendation':
        return <BookOpen size={15} className="text-indigo-400" />;
      case 'incident_resolved':
        return <CheckCircle2 size={15} className="text-emerald-400" />;
      case 'new_learning':
        return <Sparkles size={15} className="text-amber-400" />;
      default:
        return <Bell size={15} className="text-slate-400" />;
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      {/* Backdrop */}
      <div className="fixed inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose} />

      {/* Slide-out drawer on right */}
      <div className="fixed inset-y-0 right-0 flex max-w-full pl-10">
        <div className="w-screen max-w-md border-l border-slate-800 bg-[#0B0F19] shadow-2xl flex flex-col">
          {/* Drawer Header */}
          <div className="flex items-center justify-between border-b border-slate-800 px-5 py-4">
            <div className="flex items-center gap-2.5">
              <div className="rounded-lg bg-indigo-500/10 p-2 text-indigo-400 border border-indigo-500/20">
                <Bell size={18} />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-white">Notifications</h3>
                <p className="text-[11px] text-slate-400">
                  {unreadCount > 0 ? `${unreadCount} unread incident alerts` : 'All caught up'}
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
            >
              <X size={18} />
            </button>
          </div>

          {/* Subheader Filters & Actions */}
          <div className="flex items-center justify-between border-b border-slate-800/80 px-5 py-2.5 bg-slate-900/40 text-xs">
            <div className="flex items-center gap-1.5">
              <button
                onClick={() => setFilter('all')}
                className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                  filter === 'all'
                    ? 'bg-slate-800 text-white'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                All ({notifications.length})
              </button>
              <button
                onClick={() => setFilter('unread')}
                className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                  filter === 'unread'
                    ? 'bg-slate-800 text-white'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Unread ({unreadCount})
              </button>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={markAllAsRead}
                className="flex items-center gap-1 text-[11px] text-indigo-400 hover:text-indigo-300 transition-colors"
              >
                <CheckCheck size={14} />
                <span>Mark read</span>
              </button>
              <span className="text-slate-400">•</span>
              <button
                onClick={clearAll}
                className="text-[11px] text-slate-400 hover:text-rose-400 transition-colors"
              >
                Clear
              </button>
            </div>
          </div>

          {/* Notification List */}
          <div className="flex-1 overflow-y-auto p-3 space-y-2">
            {filtered.length === 0 ? (
              <div className="p-8 text-center text-xs text-slate-400">
                No notifications in this view
              </div>
            ) : (
              filtered.map((item) => (
                <div
                  key={item.id}
                  onClick={() => handleClickItem(item)}
                  className={`group relative flex gap-3 rounded-xl border p-3.5 cursor-pointer transition-all ${
                    item.read
                      ? 'border-slate-800/60 bg-slate-900/30 opacity-75 hover:opacity-100 hover:border-slate-700'
                      : 'border-indigo-500/30 bg-slate-900/80 shadow-md hover:border-indigo-500/50'
                  }`}
                >
                  {!item.read && (
                    <span className="absolute top-3.5 right-3.5 h-2 w-2 rounded-full bg-indigo-400" />
                  )}
                  <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-slate-800 border border-slate-700/60">
                    {getIcon(item.type)}
                  </div>
                  <div className="min-w-0 flex-1 pr-3">
                    <p className="text-xs font-semibold text-white group-hover:text-indigo-300 transition-colors">
                      {item.title}
                    </p>
                    <p className="mt-1 text-[11px] leading-relaxed text-slate-400">
                      {item.message}
                    </p>
                    <div className="mt-2 flex items-center justify-between text-[10px] text-slate-400">
                      <span>{item.timestamp}</span>
                      {item.link && (
                        <span className="flex items-center gap-1 text-indigo-400">
                          View details <ExternalLink size={10} />
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
