import React, { useState } from 'react';
import {
  Settings,
  User,
  Bell,
  Shield,
  RotateCcw,
  CheckCircle2,
  Lock,
  Volume2,
  VolumeX,
  Laptop,
  Check
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useIncidents } from '../context/IncidentContext';

export const SettingsPage: React.FC = () => {
  const { user, updateProfile, logout } = useAuth();
  const { isMuted, toggleSound, environment, setEnvironment } = useTheme();
  const { resetAllData } = useIncidents();

  const [name, setName] = useState(user?.name || 'Arjun Mehta');
  const [email, setEmail] = useState(user?.email || 'demo@recallops.ai');
  const [organization, setOrganization] = useState(user?.organization || 'Stripe Global Infrastructure');
  const [role, setRole] = useState(user?.role || 'Site Reliability Engineer');
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [resetSuccess, setResetSuccess] = useState(false);

  // Notification toggles
  const [notifIncidents, setNotifIncidents] = useState(true);
  const [notifAI, setNotifAI] = useState(true);
  const [notifLearning, setNotifLearning] = useState(true);

  // Password mock modal
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [passwordChanged, setPasswordChanged] = useState(false);

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile({
      name,
      email,
      organization,
      role
    });
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 2500);
  };

  const handleResetDemoData = () => {
    resetAllData();
    setResetSuccess(true);
    setTimeout(() => setResetSuccess(false), 2500);
  };

  const handleChangePassword = (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword) {
      setPasswordChanged(true);
      setCurrentPassword('');
      setNewPassword('');
      setTimeout(() => setPasswordChanged(false), 2500);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Header */}
      <div className="border-b border-slate-800/80 pb-4">
        <h1 className="text-xl font-bold tracking-tight text-white">System Settings</h1>
        <p className="text-xs text-slate-400 mt-1">
          Manage your operator profile, incident preferences, and telemetry settings.
        </p>
      </div>

      {/* Profile Section */}
      <div className="rounded-2xl border border-slate-800/80 bg-slate-900/60 p-5 sm:p-6 backdrop-blur-md space-y-4">
        <div className="flex items-center justify-between border-b border-slate-800/80 pb-3">
          <div className="flex items-center gap-2">
            <User size={18} className="text-indigo-400" />
            <h3 className="text-sm font-semibold text-white">Operator Profile</h3>
          </div>
          {saveSuccess && (
            <span className="flex items-center gap-1 text-xs text-emerald-400 font-semibold">
              <CheckCircle2 size={13} />
              <span>Profile updated</span>
            </span>
          )}
        </div>

        <form onSubmit={handleSaveProfile} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-300">Display Name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-800 bg-slate-950 px-3.5 py-2 text-xs text-white focus:border-indigo-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300">Work Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-800 bg-slate-950 px-3.5 py-2 text-xs text-white focus:border-indigo-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300">Organization</label>
              <input
                type="text"
                value={organization}
                onChange={(e) => setOrganization(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-800 bg-slate-950 px-3.5 py-2 text-xs text-white focus:border-indigo-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300">Engineering Role</label>
              <input
                type="text"
                value={role}
                onChange={(e) => setRole(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-800 bg-slate-950 px-3.5 py-2 text-xs text-white focus:border-indigo-500 focus:outline-none"
              />
            </div>
          </div>

          <button
            type="submit"
            className="rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-500 transition-colors"
          >
            Save Profile Changes
          </button>
        </form>
      </div>

      {/* Notifications & Sounds */}
      <div className="rounded-2xl border border-slate-800/80 bg-slate-900/60 p-5 sm:p-6 backdrop-blur-md space-y-4">
        <div className="flex items-center gap-2 border-b border-slate-800/80 pb-3">
          <Bell size={18} className="text-indigo-400" />
          <h3 className="text-sm font-semibold text-white">Notifications & Sound Effects</h3>
        </div>

        <div className="space-y-3 text-xs">
          <div className="flex items-center justify-between p-2 rounded-xl bg-slate-850/50">
            <div>
              <p className="font-semibold text-white">Audio Alert Synthesizer</p>
              <p className="text-slate-400">Play web-audio feedback on AI matches and incident resolution</p>
            </div>
            <button
              onClick={toggleSound}
              className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 font-semibold transition-colors ${
                !isMuted
                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                  : 'bg-slate-800 text-slate-400'
              }`}
            >
              {!isMuted ? <Volume2 size={14} /> : <VolumeX size={14} />}
              <span>{!isMuted ? 'Enabled' : 'Muted'}</span>
            </button>
          </div>

          <div className="flex items-center justify-between p-2 rounded-xl bg-slate-850/50">
            <div>
              <p className="font-semibold text-white">Incident Critical Alarms</p>
              <p className="text-slate-400">Push notification drawer updates for P1/P2 service alerts</p>
            </div>
            <input
              type="checkbox"
              checked={notifIncidents}
              onChange={(e) => setNotifIncidents(e.target.checked)}
              className="rounded border-slate-700 bg-slate-900 text-indigo-600"
            />
          </div>

          <div className="flex items-center justify-between p-2 rounded-xl bg-slate-850/50">
            <div>
              <p className="font-semibold text-white">AI Diagnostic Recalls</p>
              <p className="text-slate-400">Notify when high similarity matches are found in memory</p>
            </div>
            <input
              type="checkbox"
              checked={notifAI}
              onChange={(e) => setNotifAI(e.target.checked)}
              className="rounded border-slate-700 bg-slate-900 text-indigo-600"
            />
          </div>

          <div className="flex items-center justify-between p-2 rounded-xl bg-slate-850/50">
            <div>
              <p className="font-semibold text-white">Continuous Learning Queue</p>
              <p className="text-slate-400">Notify when new incident learning is ready for SRE review</p>
            </div>
            <input
              type="checkbox"
              checked={notifLearning}
              onChange={(e) => setNotifLearning(e.target.checked)}
              className="rounded border-slate-700 bg-slate-900 text-indigo-600"
            />
          </div>
        </div>
      </div>

      {/* Preferences & Default Environment */}
      <div className="rounded-2xl border border-slate-800/80 bg-slate-900/60 p-5 sm:p-6 backdrop-blur-md space-y-4">
        <div className="flex items-center gap-2 border-b border-slate-800/80 pb-3">
          <Laptop size={18} className="text-indigo-400" />
          <h3 className="text-sm font-semibold text-white">Environment & Telemetry Preferences</h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <div>
            <label className="block text-xs font-medium text-slate-300">Default Target Environment</label>
            <select
              value={environment}
              onChange={(e) => setEnvironment(e.target.value as any)}
              className="mt-1 w-full rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-xs text-white focus:border-indigo-500 focus:outline-none"
            >
              <option value="production">Production (Default)</option>
              <option value="staging">Staging</option>
              <option value="development">Development</option>
            </select>
          </div>
        </div>
      </div>

      {/* Security Mock Controls */}
      <div className="rounded-2xl border border-slate-800/80 bg-slate-900/60 p-5 sm:p-6 backdrop-blur-md space-y-4">
        <div className="flex items-center justify-between border-b border-slate-800/80 pb-3">
          <div className="flex items-center gap-2">
            <Lock size={18} className="text-indigo-400" />
            <h3 className="text-sm font-semibold text-white">Security & Password</h3>
          </div>
          {passwordChanged && (
            <span className="flex items-center gap-1 text-xs text-emerald-400 font-semibold">
              <CheckCircle2 size={13} />
              <span>Password updated</span>
            </span>
          )}
        </div>

        <form onSubmit={handleChangePassword} className="space-y-3 max-w-sm">
          <div>
            <label className="block text-xs font-medium text-slate-300">Current Password</label>
            <input
              type="password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              placeholder="••••••••"
              className="mt-1 w-full rounded-xl border border-slate-800 bg-slate-950 px-3.5 py-2 text-xs text-white focus:border-indigo-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300">New Password</label>
            <input
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="••••••••"
              className="mt-1 w-full rounded-xl border border-slate-800 bg-slate-950 px-3.5 py-2 text-xs text-white focus:border-indigo-500 focus:outline-none"
            />
          </div>

          <button
            type="submit"
            className="rounded-xl border border-slate-700 bg-slate-800 px-4 py-2 text-xs font-semibold text-slate-200 hover:bg-slate-750"
          >
            Update Password
          </button>
        </form>

        <div className="mt-4 pt-3 border-t border-slate-800/80 flex items-center justify-between text-xs">
          <div>
            <p className="font-semibold text-white">Active Session</p>
            <p className="text-slate-400 font-mono">Chrome 122 on Windows • 10.14.2.8</p>
          </div>
          <span className="rounded-full bg-emerald-500/10 px-2.5 py-0.5 text-[10px] font-bold text-emerald-400 border border-emerald-500/20">
            Active Now
          </span>
        </div>
      </div>

      {/* Demo Reset Section */}
      <div className="rounded-2xl border border-rose-500/30 bg-rose-500/5 p-5 sm:p-6 backdrop-blur-md flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h4 className="text-sm font-bold text-rose-400">Demo Data Reset</h4>
          <p className="text-xs text-slate-400 mt-0.5">
            Reset all local mock state, resolved incidents, and captured memory entries back to seed defaults.
          </p>
        </div>

        <div className="flex items-center gap-3">
          {resetSuccess && (
            <span className="text-xs text-emerald-400 font-semibold">Reset Complete!</span>
          )}
          <button
            type="button"
            onClick={handleResetDemoData}
            className="inline-flex items-center gap-1.5 rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-2 text-xs font-bold text-rose-300 hover:bg-rose-500/20 transition-colors"
          >
            <RotateCcw size={14} />
            <span>Reset Demo State</span>
          </button>
        </div>
      </div>
    </div>
  );
};
