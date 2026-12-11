import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { Package, Lock, Mail, ArrowRight, ShieldCheck, UserCheck, KeyRound, GraduationCap } from 'lucide-react';
import { VNR_BRANCH_GROUPS } from '../constants/branches';
import apiClient from '../api/client';

export const LoginPage: React.FC = () => {
  const { login, updateUser } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [selectedBranch, setSelectedBranch] = useState('CSE Core - Computer Science & Engineering');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const from = (location.state as any)?.from?.pathname || '/dashboard';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      await login(email.trim(), password);
      if (selectedBranch) {
        try {
          const res = await apiClient.put('/users/profile', { department: selectedBranch });
          if (res.data?.data) {
            updateUser(res.data.data);
          }
        } catch (_) {}
      }
      navigate(from, { replace: true });
    } catch (err: any) {
      setError(err.response?.data?.message || 'Invalid email or password');
    } finally {
      setLoading(false);
    }
  };

  const handleDemoLogin = async (demoEmail: string, branchName?: string) => {
    setEmail(demoEmail);
    setPassword('Password123!');
    setLoading(true);
    setError(null);
    try {
      await login(demoEmail, 'Password123!');
      const branchToApply = branchName || selectedBranch;
      if (branchToApply) {
        try {
          const res = await apiClient.put('/users/profile', { department: branchToApply });
          if (res.data?.data) {
            updateUser(res.data.data);
          }
        } catch (_) {}
      }
      navigate(from, { replace: true });
    } catch (err: any) {
      setError(err.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        <div className="text-center space-y-2">
          <div className="w-16 h-16 rounded-2xl bg-white dark:bg-slate-800 p-2 border border-slate-200 dark:border-slate-700 mx-auto shadow-md flex items-center justify-center">
            <img
              src="/vnr-logo.png"
              alt="VNR VJIET College Logo"
              className="w-12 h-12 object-contain"
            />
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Welcome Back
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
            Sign in with your verified campus credentials
          </p>
        </div>

        {/* Demo Fast Login Pills */}
        <div className="p-4 rounded-2xl bg-brand-50/70 dark:bg-brand-950/40 border border-brand-200/80 dark:border-brand-900/60 space-y-2.5">
          <p className="text-[11px] font-bold uppercase tracking-wider text-brand-700 dark:text-brand-300 flex items-center gap-1.5">
            <KeyRound className="w-3.5 h-3.5" /> Fast Demo Access (1-Click Login):
          </p>
          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={() => handleDemoLogin('student@vnrvjiet.in')}
              className="px-2.5 py-2 rounded-xl bg-white dark:bg-slate-800 text-[11px] font-semibold text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 hover:border-brand-500 transition-colors shadow-sm flex flex-col items-center"
            >
              <span>🎓 Student</span>
              <span className="text-[10px] text-slate-400 font-normal mt-0.5">Srikanth Manohar</span>
            </button>
            <button
              type="button"
              onClick={() => handleDemoLogin('staff@vnrvjiet.in')}
              className="px-2.5 py-2 rounded-xl bg-white dark:bg-slate-800 text-[11px] font-semibold text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 hover:border-brand-500 transition-colors shadow-sm flex flex-col items-center"
            >
              <span>🛡️ Staff</span>
              <span className="text-[10px] text-slate-400 font-normal mt-0.5">Ramesh Kumar</span>
            </button>
            <button
              type="button"
              onClick={() => handleDemoLogin('admin@vnrvjiet.in')}
              className="px-2.5 py-2 rounded-xl bg-white dark:bg-slate-800 text-[11px] font-semibold text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 hover:border-brand-500 transition-colors shadow-sm flex flex-col items-center"
            >
              <span>⚡ Admin</span>
              <span className="text-[10px] text-slate-400 font-normal mt-0.5">Campus IT</span>
            </button>
          </div>
        </div>

        {/* Login Form Card */}
        <div className="p-8 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xl space-y-6">
          {error && (
            <div className="p-3.5 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/50 text-xs text-red-600 dark:text-red-400">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Branch / Department Selection */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 flex items-center justify-between">
                <span className="flex items-center gap-1.5">
                  <GraduationCap className="w-4 h-4 text-brand-600 dark:text-brand-400" />
                  Select Your Branch / Department
                </span>
                <span className="text-[10px] text-brand-600 dark:text-brand-400 font-semibold bg-brand-50 dark:bg-brand-950/60 px-2 py-0.5 rounded-full border border-brand-200 dark:border-brand-900">
                  VNR VJIET
                </span>
              </label>
              <div className="relative">
                <select
                  value={selectedBranch}
                  onChange={(e) => setSelectedBranch(e.target.value)}
                  className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-brand-500 font-medium cursor-pointer"
                >
                  {VNR_BRANCH_GROUPS.map((group) => (
                    <optgroup key={group.groupName} label={`── ${group.groupName} ──`} className="font-bold text-slate-800 dark:text-slate-200 bg-slate-100 dark:bg-slate-900">
                      {group.branches.map((b) => (
                        <option key={b.code} value={b.label} className="font-normal text-slate-700 dark:text-slate-300">
                          {b.label}
                        </option>
                      ))}
                    </optgroup>
                  ))}
                </select>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                College Email
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="student@vnrvjiet.in"
                  className="w-full text-xs pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-brand-500"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full text-xs pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-brand-500"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-xl text-xs font-bold text-white bg-brand-600 hover:bg-brand-700 disabled:opacity-50 transition-colors shadow-md shadow-brand-500/20 flex items-center justify-center gap-2"
            >
              {loading ? 'Authenticating...' : 'Sign In'}
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <div className="pt-2 text-center text-xs text-slate-500">
            Don't have an account yet?{' '}
            <Link to="/register" className="font-semibold text-brand-600 dark:text-brand-400 hover:underline">
              Create student account
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
