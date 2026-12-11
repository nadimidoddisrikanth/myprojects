import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Sparkles,
  CheckCircle2,
  ArrowRight,
  Play,
  RotateCcw,
  Zap,
  ExternalLink
} from 'lucide-react';
import { Modal } from '../common/Modal';
import { useTheme } from '../../context/ThemeContext';
import { useIncidents } from '../../context/IncidentContext';

export const DemoFlowGuideModal: React.FC = () => {
  const { isDemoGuideOpen, setDemoGuideOpen } = useTheme();
  const { resetAllData } = useIncidents();
  const navigate = useNavigate();

  const demoSteps = [
    {
      num: 1,
      title: 'Authentication & System Shell',
      desc: 'Demo credentials prefilled (demo@recallops.ai / demo123), protected enterprise routing.',
      route: '/dashboard'
    },
    {
      num: 2,
      title: 'Live Incident Dashboard',
      desc: 'System health banner, KPIs (MTTR 32m, Knowledge Reuse 78%), AI Recall insights, response pipeline.',
      route: '/dashboard'
    },
    {
      num: 3,
      title: 'Create & Simulate New Incident',
      desc: 'Use one-click "Quick-Fill Demo Scenario" (Payment API Latency Spike & Worker Starvation).',
      route: '/incidents/new'
    },
    {
      num: 4,
      title: 'AI Multi-Step Neural Diagnostic Scan',
      desc: 'Watches 4-step real-time progress: Context -> Memory Search -> Vector Comparison -> Resolution.',
      route: '/incidents/INC-1042'
    },
    {
      num: 5,
      title: 'Historical Recall & Semantic Matching',
      desc: 'RecallOps recalls 3 past incidents (INC-0871 with 94% similarity), root cause, and verified resolution.',
      route: '/incidents/INC-1042'
    },
    {
      num: 6,
      title: 'Runbook Recommendation & Execution',
      desc: 'RB-021 (Database Connection Pool Recovery) recommended with 94% historical success rate.',
      route: '/runbooks/RB-021'
    },
    {
      num: 7,
      title: 'Resolve Incident & Capture Learning',
      desc: 'Interactive modal extracts lesson learned and saves new memory to Organizational Memory.',
      route: '/incidents/INC-1042'
    },
    {
      num: 8,
      title: 'AI Copilot & Active Model Training',
      desc: 'Query AI Memory Copilot and fine-tune neural model weights with related incident post-mortems.',
      route: '/learning'
    }
  ];

  const handleStartDemo = () => {
    setDemoGuideOpen(false);
    navigate('/incidents/new');
  };

  const handleResetData = () => {
    resetAllData();
    setDemoGuideOpen(false);
    navigate('/dashboard');
  };

  return (
    <Modal
      isOpen={isDemoGuideOpen}
      onClose={() => setDemoGuideOpen(false)}
      title="RecallOps AI — Hackathon Demo Tour Guide"
      subtitle="Complete end-to-end incident response & organizational memory walkthrough"
      maxWidth="3xl"
    >
      <div className="space-y-6">
        {/* Core USP Banner */}
        <div className="rounded-xl border border-indigo-500/30 bg-gradient-to-r from-indigo-950/60 via-purple-950/40 to-slate-900 p-4">
          <div className="flex items-center gap-2 text-indigo-400 font-semibold text-xs tracking-wider uppercase">
            <Zap size={14} className="text-cyan-400" />
            <span>The Core Value Proposition</span>
          </div>
          <h4 className="mt-1 text-base font-bold text-white">
            &ldquo;The more incidents RecallOps AI sees, the smarter its organizational memory becomes.&rdquo;
          </h4>
          <p className="mt-1 text-xs text-slate-400 leading-relaxed">
            Engineers no longer re-investigate the same root causes. RecallOps synthesizes past post-mortems,
            recommends tested runbooks, and turns every incident into persistent organizational intelligence.
          </p>
        </div>

        {/* Step-by-Step Flow List */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {demoSteps.map((s) => (
            <div
              key={s.num}
              onClick={() => {
                setDemoGuideOpen(false);
                navigate(s.route);
              }}
              className="group flex items-start gap-3 rounded-xl border border-slate-800 bg-slate-900/60 p-3.5 hover:border-indigo-500/40 hover:bg-slate-800/40 cursor-pointer transition-all"
            >
              <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-indigo-600/20 text-indigo-300 font-bold text-xs border border-indigo-500/30 group-hover:bg-indigo-600 group-hover:text-white transition-colors">
                {s.num}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between">
                  <h5 className="text-xs font-semibold text-white group-hover:text-indigo-300 transition-colors">
                    {s.title}
                  </h5>
                  <ExternalLink size={12} className="text-slate-400 opacity-0 group-hover:opacity-100 transition-opacity" />
                </div>
                <p className="mt-1 text-[11px] leading-relaxed text-slate-400">{s.desc}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Footer actions */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 border-t border-slate-800 pt-4">
          <button
            onClick={handleResetData}
            className="flex items-center gap-1.5 text-xs text-slate-400 hover:text-rose-400 transition-colors"
          >
            <RotateCcw size={14} />
            <span>Reset Demo to Clean State</span>
          </button>

          <div className="flex items-center gap-3">
            <button
              onClick={() => setDemoGuideOpen(false)}
              className="rounded-lg border border-slate-700 bg-slate-800 px-4 py-2 text-xs font-medium text-slate-300 hover:bg-slate-750 transition-colors"
            >
              Close Guide
            </button>
            <button
              onClick={handleStartDemo}
              className="flex items-center gap-2 rounded-lg bg-gradient-to-r from-indigo-600 to-purple-600 px-4 py-2 text-xs font-semibold text-white shadow-lg shadow-indigo-500/25 hover:from-indigo-500 hover:to-purple-500 transition-all"
            >
              <Play size={14} />
              <span>Launch Demo Flow (New Incident)</span>
            </button>
          </div>
        </div>
      </div>
    </Modal>
  );
};
