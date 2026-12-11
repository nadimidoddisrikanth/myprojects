import React, { useState, useEffect, useRef } from 'react';
import { Match, MatchMessage, ApiResponse } from '../types';
import apiClient from '../api/client';
import { useAuth } from '../contexts/AuthContext';
import { X, Send, Shield, Lock, CheckCheck } from 'lucide-react';

interface SafeContactModalProps {
  match: Match | null;
  onClose: () => void;
}

export const SafeContactModal: React.FC<SafeContactModalProps> = ({ match, onClose }) => {
  const { user } = useAuth();
  const [messages, setMessages] = useState<MatchMessage[]>([]);
  const [inputText, setInputText] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!match) return;

    const loadMessages = async () => {
      try {
        const res = await apiClient.get<ApiResponse<MatchMessage[]>>(`/matches/${match.id}/messages`);
        if (res.data.success && res.data.data) {
          setMessages(res.data.data);
        }
      } catch (err) {
        console.error('Failed to load match messages:', err);
      } finally {
        setIsLoading(false);
      }
    };

    loadMessages();
  }, [match]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  if (!match) return null;

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() || isSending) return;

    setIsSending(true);
    try {
      const res = await apiClient.post<ApiResponse<MatchMessage>>(`/matches/${match.id}/messages`, {
        content: inputText.trim(),
      });
      if (res.data.success && res.data.data) {
        setMessages((prev) => [...prev, res.data.data]);
        setInputText('');
      }
    } catch (err) {
      console.error('Failed to send safe message:', err);
    } finally {
      setIsSending(false);
    }
  };

  const otherPersonName =
    match.lostItem.reporter.id === user?.id
      ? match.foundItem.reporter.fullName
      : match.lostItem.reporter.fullName;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm animate-fade-in">
      <div className="w-full max-w-lg rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl flex flex-col h-[560px] overflow-hidden">
        {/* Modal Header */}
        <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-slate-50/70 dark:bg-slate-800/40">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-brand-500/10 text-brand-500">
              <Shield className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-1.5">
                Safe Contact System
              </h4>
              <p className="text-[11px] text-slate-500">
                Communicating with {otherPersonName} regarding {match.lostItem.name}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Security Warning Notice */}
        <div className="px-4 py-2 bg-brand-50/60 dark:bg-brand-950/30 border-b border-brand-100/60 dark:border-brand-900/40 text-[11px] text-brand-700 dark:text-brand-300 flex items-center gap-2">
          <Lock className="w-3.5 h-3.5 shrink-0" />
          <span>Your personal email &amp; phone are protected. Keep conversations within the portal.</span>
        </div>

        {/* Messages Body */}
        <div className="flex-1 p-4 overflow-y-auto space-y-3 bg-slate-50/30 dark:bg-slate-950/20">
          {isLoading ? (
            <div className="text-center py-10 text-slate-400 text-xs">Loading messages...</div>
          ) : messages.length === 0 ? (
            <div className="text-center py-12 px-6 text-slate-400 space-y-2">
              <Shield className="w-8 h-8 mx-auto text-brand-400/50" />
              <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                Start a secure conversation
              </p>
              <p className="text-[11px] text-slate-500 max-w-xs mx-auto">
                Ask identifying questions (e.g. wallpaper, specific scratches, accessories) before arranging an in-person meeting.
              </p>
            </div>
          ) : (
            messages.map((msg) => {
              const isMine = msg.senderId === user?.id;
              return (
                <div
                  key={msg.id}
                  className={`flex flex-col ${isMine ? 'items-end' : 'items-start'}`}
                >
                  <div
                    className={`max-w-[80%] rounded-2xl px-4 py-2.5 text-xs shadow-sm leading-relaxed ${
                      isMine
                        ? 'bg-brand-600 text-white rounded-br-none'
                        : 'bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 rounded-bl-none border border-slate-200/80 dark:border-slate-700'
                    }`}
                  >
                    <p>{msg.content}</p>
                    <div
                      className={`text-[9px] mt-1 text-right flex items-center justify-end gap-1 ${
                        isMine ? 'text-brand-200' : 'text-slate-400'
                      }`}
                    >
                      <span>
                        {new Date(msg.sentAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                      {isMine && <CheckCheck className="w-3 h-3" />}
                    </div>
                  </div>
                </div>
              );
            })
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Message Input Footer */}
        <form onSubmit={handleSendMessage} className="p-3 border-t border-slate-100 dark:border-slate-800 flex items-center gap-2 bg-white dark:bg-slate-900">
          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder="Type your message..."
            className="flex-1 text-xs px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-brand-500"
          />
          <button
            type="submit"
            disabled={!inputText.trim() || isSending}
            className="p-2.5 rounded-xl bg-brand-600 text-white hover:bg-brand-700 disabled:opacity-50 transition-colors shadow-sm"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
};
