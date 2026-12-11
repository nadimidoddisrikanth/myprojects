import React, { useState, useRef, useEffect } from 'react';
import {
  Menu,
  Search,
  Bell,
  Volume2,
  VolumeX,
  Server,
  Sparkles,
  ChevronDown,
  CheckCircle,
  AlertTriangle,
  ExternalLink,
  Bot
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useIncidents } from '../../context/IncidentContext';
import { useNotifications } from '../../context/NotificationContext';
import { useTheme } from '../../context/ThemeContext';
import { useAIAgent } from '../../context/AIAgentContext';
import { Environment } from '../../types';

interface TopbarProps {
  onOpenSidebar: () => void;
  onOpenSearch: () => void;
  onOpenNotifications: () => void;
}

export const Topbar: React.FC<TopbarProps> = ({
  onOpenSidebar,
  onOpenSearch,
  onOpenNotifications
}) => {
  const { user } = useAuth();
  const { services, activeIncidents } = useIncidents();
  const { unreadCount } = useNotifications();
  const { environment, setEnvironment, isMuted, toggleSound, setDemoGuideOpen } = useTheme();
  const { openChat, currentModelVersion } = useAIAgent();

  const [isEnvDropdownOpen, setIsEnvDropdownOpen] = useState(false);
  const [isStatusPopoverOpen, setIsStatusPopoverOpen] = useState(false);
  const envDropdownRef = useRef<HTMLDivElement>(null);
  const statusPopoverRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (envDropdownRef.current && !envDropdownRef.current.contains(e.target as Node)) {
        setIsEnvDropdownOpen(false);
      }
      if (statusPopoverRef.current && !statusPopoverRef.current.contains(e.target as Node)) {
        setIsStatusPopoverOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const hasDegraded = services.some((s) => s.status === 'degraded' || s.status === 'outage');

  return (
    <header className="sticky top-0 z-30 flex h-16 w-full items-center justify-between border-b border-slate-800/80 bg-[#0B0F19]/90 px-4 backdrop-blur-md lg:px-8">
      {/* Left: Mobile hamburger & search shortcut */}
      <div className="flex items-center gap-3">
        <button
          onClick={onOpenSidebar}
          className="rounded-lg p-2 text-slate-400 hover:bg-slate-800 hover:text-white lg:hidden"
        >
          <Menu size={20} />
        </button>

        {/* Global Search Trigger Bar */}
        <button
          onClick={onOpenSearch}
          className="flex items-center gap-3 rounded-lg border border-slate-800 bg-slate-900/60 px-3.5 py-1.5 text-xs text-slate-400 hover:border-slate-700 hover:bg-slate-850 hover:text-slate-200 transition-all w-52 sm:w-72"
        >
          <Search size={14} className="text-slate-400 shrink-0" />
          <span className="truncate">Search incidents, memory, runbooks...</span>
          <span className="ml-auto hidden rounded border border-slate-700 bg-slate-800 px-1.5 py-0.5 text-[10px] font-mono text-slate-400 sm:inline-block">
            ⌘K
          </span>
        </button>
      </div>

      {/* Right Controls */}
      <div className="flex items-center gap-2.5">
        {/* System Health Status Indicator */}
        <div className="relative" ref={statusPopoverRef}>
          <button
            onClick={() => setIsStatusPopoverOpen(!isStatusPopoverOpen)}
            className={`hidden md:flex items-center gap-2 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors ${
              hasDegraded
                ? 'border-amber-500/30 bg-amber-500/10 text-amber-300 hover:bg-amber-500/20'
                : 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300 hover:bg-emerald-500/20'
            }`}
          >
            <span className="relative flex h-2 w-2">
              {hasDegraded && (
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
              )}
              <span
                className={`relative inline-flex rounded-full h-2 w-2 ${
                  hasDegraded ? 'bg-amber-400' : 'bg-emerald-400'
                }`}
              ></span>
            </span>
            <span>{hasDegraded ? '1 Service Degraded' : 'All Systems Operational'}</span>
            <ChevronDown size={13} className="text-slate-400" />
          </button>

          {/* Status Popover Dropdown */}
          {isStatusPopoverOpen && (
            <div className="absolute right-0 mt-2 w-80 rounded-xl border border-slate-700/80 bg-slate-900 p-4 shadow-xl z-50">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <div className="flex items-center gap-2">
                  <Server size={16} className="text-indigo-400" />
                  <span className="text-xs font-semibold text-white">System Service Health</span>
                </div>
                <span className="text-[10px] text-slate-400">Live Telemetry</span>
              </div>
              <div className="mt-3 space-y-2 max-h-60 overflow-y-auto pr-1">
                {services.map((srv) => (
                  <div
                    key={srv.name}
                    className="flex items-center justify-between rounded-lg bg-slate-800/40 px-2.5 py-2 text-xs"
                  >
                    <div className="flex items-center gap-2">
                      <span
                        className={`h-2 w-2 rounded-full ${
                          srv.status === 'operational'
                            ? 'bg-emerald-400'
                            : srv.status === 'degraded'
                            ? 'bg-amber-400 animate-pulse'
                            : 'bg-rose-500'
                        }`}
                      />
                      <span className="font-medium text-slate-200">{srv.name}</span>
                    </div>
                    <div className="flex items-center gap-2 text-[11px] text-slate-400">
                      <span>{srv.latencyMs}ms</span>
                      <span className="font-mono text-emerald-400">{srv.uptimePercentage}%</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Environment Selector */}
        <div className="relative" ref={envDropdownRef}>
          <button
            onClick={() => setIsEnvDropdownOpen(!isEnvDropdownOpen)}
            className="flex items-center gap-1.5 rounded-lg border border-slate-800 bg-slate-900/60 px-2.5 py-1.5 text-xs font-medium text-slate-300 hover:border-slate-700 hover:text-white transition-colors"
          >
            <span
              className={`h-2 w-2 rounded-full ${
                environment === 'production'
                  ? 'bg-emerald-400'
                  : environment === 'staging'
                  ? 'bg-amber-400'
                  : 'bg-cyan-400'
              }`}
            />
            <span className="capitalize">{environment}</span>
            <ChevronDown size={13} className="text-slate-400" />
          </button>

          {isEnvDropdownOpen && (
            <div className="absolute right-0 mt-2 w-44 rounded-xl border border-slate-700/80 bg-slate-900 p-1.5 shadow-xl z-50">
              {(['production', 'staging', 'development'] as Environment[]).map((env) => (
                <button
                  key={env}
                  onClick={() => {
                    setEnvironment(env);
                    setIsEnvDropdownOpen(false);
                  }}
                  className={`flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors ${
                    environment === env
                      ? 'bg-indigo-600/20 text-indigo-300 font-semibold'
                      : 'text-slate-300 hover:bg-slate-800'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <span
                      className={`h-2 w-2 rounded-full ${
                        env === 'production'
                          ? 'bg-emerald-400'
                          : env === 'staging'
                          ? 'bg-amber-400'
                          : 'bg-cyan-400'
                      }`}
                    />
                    <span className="capitalize">{env}</span>
                  </div>
                  {environment === env && <CheckCircle size={14} className="text-indigo-400" />}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Sound Toggle */}
        <button
          onClick={toggleSound}
          title={isMuted ? 'Unmute alert audio' : 'Mute alert audio'}
          className="rounded-lg border border-slate-800 bg-slate-900/60 p-2 text-slate-400 hover:border-slate-700 hover:text-slate-200 transition-colors"
        >
          {isMuted ? <VolumeX size={16} /> : <Volume2 size={16} className="text-indigo-400" />}
        </button>

        {/* AI Incident Agent / Chat Trigger */}
        <button
          onClick={() => openChat()}
          className="flex items-center gap-1.5 rounded-lg border border-indigo-500/40 bg-gradient-to-r from-indigo-950/70 to-purple-950/70 px-2.5 py-1.5 text-xs font-semibold text-indigo-200 hover:border-indigo-400 hover:text-white transition-all shadow-sm shadow-indigo-950/50 group cursor-pointer"
          title="Chat with RecallOps AI Incident Copilot"
        >
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-cyan-400"></span>
          </span>
          <Bot size={14} className="text-indigo-400 group-hover:scale-110 transition-transform" />
          <span className="hidden sm:inline">AI Agent ({currentModelVersion.replace('RecallOps-Hindsight-', '')})</span>
          <span className="sm:hidden">AI</span>
        </button>

        {/* Guided Demo Button */}
        <button
          onClick={() => setDemoGuideOpen(true)}
          className="hidden sm:inline-flex items-center gap-1.5 rounded-lg border border-purple-500/30 bg-purple-500/10 px-2.5 py-1.5 text-xs font-semibold text-purple-300 hover:bg-purple-500/20 transition-colors shadow-sm"
        >
          <Sparkles size={14} className="text-purple-400" />
          <span>Demo Guide</span>
        </button>

        {/* Notification Bell */}
        <button
          onClick={onOpenNotifications}
          className="relative rounded-lg border border-slate-800 bg-slate-900/60 p-2 text-slate-400 hover:border-slate-700 hover:text-slate-200 transition-colors"
        >
          <Bell size={16} />
          {unreadCount > 0 && (
            <span className="absolute -top-1 -right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] font-bold text-white shadow-sm">
              {unreadCount}
            </span>
          )}
        </button>

        {/* User Avatar */}
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600 font-bold text-xs text-white border border-indigo-400/40">
          {user?.name ? user.name.slice(0, 2).toUpperCase() : 'AM'}
        </div>
      </div>
    </header>
  );
};
