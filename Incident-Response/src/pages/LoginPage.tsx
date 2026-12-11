import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  BrainCircuit,
  Lock,
  Mail,
  ArrowRight,
  Shield,
  Zap,
  CheckCircle2,
  AlertCircle,
  Sparkles
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export const LoginPage: React.FC = () => {
  const [email, setEmail] = useState('demo@recallops.ai');
  const [password, setPassword] = useState('demo123');
  const [remember, setRemember] = useState(true);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { login, loginAsDemo } = useAuth();
  const navigate = useNavigate();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!email.trim() || !password.trim()) {
      setError('Please provide both email and password.');
      return;
    }

    setIsLoading(true);
    try {
      await login(email, password, remember);
      navigate('/dashboard');
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Invalid credentials. Use demo@recallops.ai');
    } finally {
      setIsLoading(false);
    }
  };

  const handleQuickDemo = async () => {
    setIsLoading(true);
    try {
      await loginAsDemo();
      navigate('/dashboard');
    } finally {
      setIsLoading(false);
    }
  };

  const pipelineSteps = [
    { title: 'Incident', desc: 'Anomaly detected in production' },
    { title: 'Analyze', desc: 'Extract log traces & root causes' },
    { title: 'Recall', desc: 'Scan 1,284 organizational memories' },
    { title: 'Resolve', desc: 'Apply battle-tested runbook fix' },
    { title: 'Learn', desc: 'Compound intelligence for next time' }
  ];

  return (
    <div className="flex min-h-screen bg-[#080C14] text-slate-100">
      {/* Left Column: Polished Login Form */}
      <div className="flex flex-1 flex-col justify-center px-6 py-12 lg:px-16 xl:px-24">
        <div className="mx-auto w-full max-w-sm">
          {/* Logo & Product Name */}
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-tr from-indigo-600 via-indigo-500 to-purple-500 shadow-lg shadow-indigo-500/25">
              <BrainCircuit size={22} className="text-white" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-xl font-bold tracking-tight text-white">RecallOps</span>
                <span className="rounded bg-indigo-500/20 px-1.5 py-0.5 text-[10px] font-bold text-indigo-400 border border-indigo-500/30">
                  AI
                </span>
              </div>
            </div>
          </div>

          <h2 className="mt-8 text-2xl font-bold tracking-tight text-white">
            Welcome back to RecallOps
          </h2>
          <p className="mt-2 text-xs text-slate-400">
            Turn every incident into organizational memory.
          </p>

          {/* Quick Demo Login Pill */}
          <div className="mt-5 rounded-xl border border-indigo-500/30 bg-indigo-950/20 p-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-semibold text-indigo-300">
                <Sparkles size={14} className="text-indigo-400" />
                <span>Preloaded Demo Credentials</span>
              </div>
              <button
                type="button"
                onClick={handleQuickDemo}
                className="rounded-lg bg-indigo-600 px-3 py-1 text-xs font-bold text-white shadow-sm hover:bg-indigo-500 transition-colors"
              >
                1-Click Sign In
              </button>
            </div>
            <p className="mt-1 text-[11px] text-slate-400 font-mono">
              demo@recallops.ai • demo123
            </p>
          </div>

          {error && (
            <div className="mt-4 flex items-center gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-xs text-rose-300">
              <AlertCircle size={15} className="shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleLogin} className="mt-6 space-y-4">
            <div>
              <label className="block text-xs font-medium text-slate-300">Work Email</label>
              <div className="relative mt-1.5">
                <Mail size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@company.com"
                  required
                  className="w-full rounded-xl border border-slate-800 bg-slate-900/80 pl-9 pr-3.5 py-2.5 text-xs text-white placeholder-slate-400 focus:border-indigo-500 focus:outline-none transition-colors"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between">
                <label className="block text-xs font-medium text-slate-300">Password</label>
                <a href="#forgot" className="text-xs text-indigo-400 hover:text-indigo-300">
                  Forgot password?
                </a>
              </div>
              <div className="relative mt-1.5">
                <Lock size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                  className="w-full rounded-xl border border-slate-800 bg-slate-900/80 pl-9 pr-3.5 py-2.5 text-xs text-white placeholder-slate-400 focus:border-indigo-500 focus:outline-none transition-colors"
                />
              </div>
            </div>

            <div className="flex items-center justify-between pt-1">
              <label className="flex items-center gap-2 cursor-pointer text-xs text-slate-300">
                <input
                  type="checkbox"
                  checked={remember}
                  onChange={(e) => setRemember(e.target.checked)}
                  className="rounded border-slate-700 bg-slate-900 text-indigo-600 focus:ring-0"
                />
                <span>Remember this workstation</span>
              </label>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 py-2.5 text-xs font-bold text-white shadow-lg shadow-indigo-500/25 hover:from-indigo-500 hover:to-purple-500 transition-all disabled:opacity-50"
            >
              <span>{isLoading ? 'Authenticating...' : 'Sign In to Workspace'}</span>
              <ArrowRight size={14} />
            </button>
          </form>

          <p className="mt-8 text-center text-xs text-slate-400">
            Don&apos;t have an account?{' '}
            <Link to="/register" className="font-semibold text-indigo-400 hover:text-indigo-300">
              Register organization
            </Link>
          </p>
        </div>
      </div>

      {/* Right Column: Subtle Product Visualization Side Panel */}
      <div className="relative hidden w-0 flex-1 lg:flex flex-col justify-center items-center overflow-hidden border-l border-slate-800/80 bg-gradient-to-br from-[#0B0F19] via-[#0F172A] to-[#120F26] p-12">
        <div className="max-w-md w-full">
          <div className="inline-flex items-center gap-2 rounded-full border border-indigo-500/30 bg-indigo-500/10 px-3 py-1 text-xs font-semibold text-indigo-300 mb-6">
            <Zap size={13} className="text-cyan-400" />
            <span>AI Incident Intelligence</span>
          </div>

          <h3 className="text-2xl font-bold tracking-tight text-white leading-tight">
            &ldquo;The more incidents RecallOps AI sees, the smarter its organizational memory becomes.&rdquo;
          </h3>

          <p className="mt-3 text-xs text-slate-400 leading-relaxed">
            Eliminate repetitive investigation loops. RecallOps recalls past root causes, runbooks, and verified fixes within seconds of an anomaly.
          </p>

          {/* Stepper Pipeline Visualization */}
          <div className="mt-8 space-y-3">
            {pipelineSteps.map((st, i) => (
              <div
                key={st.title}
                className="flex items-center gap-3.5 rounded-xl border border-slate-800/80 bg-slate-900/60 p-3 backdrop-blur-sm"
              >
                <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-indigo-600/20 text-indigo-300 font-mono text-xs font-bold border border-indigo-500/30">
                  {i + 1}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-white">{st.title}</span>
                    <span className="text-[10px] font-mono text-indigo-400">Step 0{i + 1}</span>
                  </div>
                  <p className="text-[11px] text-slate-400">{st.desc}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-8 rounded-xl border border-purple-500/20 bg-purple-500/5 p-4 flex items-center justify-between text-xs">
            <span className="text-slate-400">Total Memories Ready:</span>
            <span className="font-bold text-purple-300 font-mono">1,284 Historical Cases</span>
          </div>
        </div>
      </div>
    </div>
  );
};
