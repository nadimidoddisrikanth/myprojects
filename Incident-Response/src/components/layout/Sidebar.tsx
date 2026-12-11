import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  AlertOctagon,
  PlusCircle,
  BrainCircuit,
  BookOpen,
  BarChart3,
  Sparkles,
  Settings,
  LogOut,
  Shield,
  Layers,
  ChevronRight,
  HelpCircle,
  Bot
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useIncidents } from '../../context/IncidentContext';
import { useTheme } from '../../context/ThemeContext';
import { useAIAgent } from '../../context/AIAgentContext';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ isOpen, onClose }) => {
  const { user, logout } = useAuth();
  const { activeIncidents, memoryStats } = useIncidents();
  const { setDemoGuideOpen } = useTheme();
  const { openChat, currentModelVersion } = useAIAgent();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navItems = [
    { label: 'Overview', to: '/dashboard', icon: LayoutDashboard },
    {
      label: 'Incidents',
      to: '/incidents',
      icon: AlertOctagon,
      badge: activeIncidents.length > 0 ? activeIncidents.length : undefined,
      badgeColor: 'bg-rose-500/20 text-rose-300 border-rose-500/30'
    },
    { label: 'New Incident', to: '/incidents/new', icon: PlusCircle, isHighlight: true },
    {
      label: 'Incident Memory',
      to: '/memory',
      icon: BrainCircuit,
      badge: `${memoryStats.total}`,
      badgeColor: 'bg-purple-500/20 text-purple-300 border-purple-500/30'
    },
    { label: 'Runbooks', to: '/runbooks', icon: BookOpen },
    { label: 'Analytics', to: '/analytics', icon: BarChart3 },
    {
      label: 'Learning & AI Copilot',
      to: '/learning',
      icon: Sparkles,
      badge: 'Train AI',
      badgeColor: 'bg-purple-500/20 text-purple-300 border-purple-500/30'
    },
    { label: 'Settings', to: '/settings', icon: Settings }
  ];

  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/70 backdrop-blur-sm lg:hidden"
          onClick={onClose}
        />
      )}

      <aside
        className={`fixed top-0 bottom-0 left-0 z-40 flex w-64 flex-col border-r border-slate-800/80 bg-[#0B0F19] transition-transform duration-300 ease-in-out lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Brand Header */}
        <div className="flex h-16 shrink-0 items-center justify-between border-b border-slate-800/80 px-5">
          <NavLink to="/dashboard" className="flex items-center gap-2.5 group">
            <div className="relative flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-tr from-indigo-600 via-indigo-500 to-purple-500 shadow-md shadow-indigo-500/20 group-hover:scale-105 transition-transform">
              <BrainCircuit size={20} className="text-white" />
              <span className="absolute -top-1 -right-1 flex h-2.5 w-2.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-cyan-400"></span>
              </span>
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-base font-bold tracking-tight text-white">RecallOps</span>
                <span className="rounded bg-indigo-500/20 px-1.5 py-0.2 text-[10px] font-bold text-indigo-400 border border-indigo-500/30">
                  AI
                </span>
              </div>
              <p className="text-[10px] font-medium text-slate-400 tracking-wide">ORGANIZATIONAL MEMORY</p>
            </div>
          </NavLink>
        </div>

        {/* Navigation list */}
        <div className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
          <div className="px-3 pb-2 text-[10px] font-bold uppercase tracking-wider text-slate-400">
            Core Operations
          </div>
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={() => onClose()}
              className={({ isActive }) =>
                `group flex items-center justify-between rounded-lg px-3 py-2 text-xs font-medium transition-all ${
                  isActive
                    ? 'bg-indigo-600/15 text-indigo-300 border border-indigo-500/30 font-semibold'
                    : item.isHighlight
                    ? 'text-cyan-400 hover:bg-cyan-500/10 border border-cyan-500/20'
                    : 'text-slate-400 hover:bg-slate-800/60 hover:text-slate-200'
                }`
              }
            >
              <div className="flex items-center gap-2.5">
                <item.icon
                  size={17}
                  className={`transition-colors ${
                    item.isHighlight
                      ? 'text-cyan-400'
                      : 'text-slate-400 group-hover:text-slate-200'
                  }`}
                />
                <span>{item.label}</span>
              </div>
              {item.badge && (
                <span
                  className={`rounded-full px-2 py-0.5 text-[10px] font-semibold border ${
                    item.badgeColor || 'bg-slate-800 text-slate-300 border-slate-700'
                  }`}
                >
                  {item.badge}
                </span>
              )}
            </NavLink>
          ))}

          {/* Organizational Memory USP Callout Widget */}
          <div className="pt-4">
            <div className="rounded-xl border border-indigo-500/20 bg-gradient-to-br from-indigo-950/40 via-purple-950/20 to-slate-900/60 p-3.5 backdrop-blur-sm">
              <div className="flex items-center gap-2 text-indigo-400">
                <BrainCircuit size={15} />
                <span className="text-xs font-semibold">Memory Health</span>
              </div>
              <p className="mt-1 text-[11px] leading-relaxed text-slate-400">
                &ldquo;The more incidents RecallOps sees, the smarter it becomes.&rdquo;
              </p>
              <div className="mt-3 flex items-center justify-between text-[11px]">
                <span className="text-slate-400">Active Memory:</span>
                <span className="font-semibold text-white">{memoryStats.total} post-mortems</span>
              </div>
              <div className="mt-1 flex items-center justify-between text-[11px]">
                <span className="text-slate-400">Knowledge Reuse:</span>
                <span className="font-semibold text-emerald-400">78% (+{memoryStats.growthPercent}%)</span>
              </div>
              <div className="mt-2.5 w-full bg-slate-800/80 rounded-full h-1.5 overflow-hidden">
                <div className="bg-gradient-to-r from-indigo-500 to-purple-500 h-1.5 rounded-full w-[78%]"></div>
              </div>

              {/* Direct AI Model Chat Trigger */}
              <button
                onClick={() => {
                  openChat();
                  onClose();
                }}
                className="mt-3 w-full flex items-center justify-between rounded-lg bg-indigo-600/25 hover:bg-indigo-600/35 border border-indigo-500/30 px-2.5 py-1.5 text-[11px] font-semibold text-indigo-200 hover:text-white transition-all cursor-pointer group"
              >
                <div className="flex items-center gap-1.5">
                  <Bot size={14} className="text-indigo-400 group-hover:scale-110 transition-transform" />
                  <span>Open AI Chatbot</span>
                </div>
                <span className="rounded bg-indigo-500/30 px-1 py-0.2 font-mono text-[9px] text-cyan-300">
                  {currentModelVersion.replace('RecallOps-Hindsight-', '')}
                </span>
              </button>
            </div>
          </div>

          {/* Quick Guided Demo Button */}
          <div className="pt-2">
            <button
              onClick={() => setDemoGuideOpen(true)}
              className="w-full flex items-center justify-between rounded-lg border border-purple-500/30 bg-purple-500/10 px-3 py-2 text-xs font-medium text-purple-300 hover:bg-purple-500/20 transition-colors"
            >
              <div className="flex items-center gap-2">
                <Sparkles size={15} className="text-purple-400 animate-pulse" />
                <span>Demo Walkthrough</span>
              </div>
              <ChevronRight size={14} />
            </button>
          </div>
        </div>

        {/* User Profile Footer */}
        <div className="shrink-0 border-t border-slate-800/80 p-3 bg-slate-900/40">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-indigo-600/30 text-indigo-300 font-bold text-xs border border-indigo-500/30">
                {user?.name ? user.name.slice(0, 2).toUpperCase() : 'AM'}
              </div>
              <div className="min-w-0">
                <p className="truncate text-xs font-semibold text-slate-200">{user?.name || 'Arjun Mehta'}</p>
                <p className="truncate text-[10px] text-slate-400">{user?.role || 'Lead SRE'}</p>
              </div>
            </div>
            <button
              onClick={handleLogout}
              title="Logout session"
              className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-500/10 hover:text-rose-400 transition-colors"
            >
              <LogOut size={16} />
            </button>
          </div>
        </div>
      </aside>
    </>
  );
};
