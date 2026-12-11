import React, { useState } from 'react';
import {
  BarChart3,
  TrendingDown,
  TrendingUp,
  Clock,
  BrainCircuit,
  Zap,
  CheckCircle2,
  AlertTriangle,
  RotateCcw,
  BookOpen,
  Layers,
  Sparkles
} from 'lucide-react';
import { INITIAL_ANALYTICS } from '../data/mockAnalytics';

export const AnalyticsPage: React.FC = () => {
  const [timeRange, setTimeRange] = useState<'30d' | '90d' | '1y'>('90d');
  const analytics = INITIAL_ANALYTICS;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800/80 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold tracking-tight text-white">Incident & Memory Analytics</h1>
            <span className="rounded-full bg-emerald-500/20 px-2.5 py-0.5 text-[10px] font-bold text-emerald-300 border border-emerald-500/30">
              PERFORMANCE IMPACT
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Quantifying the measurable impact of organizational memory on MTTR, resolution speed, and knowledge reuse.
          </p>
        </div>

        <div className="flex items-center gap-1.5 rounded-xl border border-slate-800 bg-slate-900/60 p-1 text-xs">
          {(['30d', '90d', '1y'] as const).map((r) => (
            <button
              key={r}
              onClick={() => setTimeRange(r)}
              className={`rounded-lg px-3 py-1.5 font-medium uppercase transition-colors ${
                timeRange === r
                  ? 'bg-indigo-600 text-white font-semibold'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              {r}
            </button>
          ))}
        </div>
      </div>

      {/* Top Headline KPIs */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3.5">
        <div className="rounded-xl border border-slate-800/80 bg-slate-900/60 p-4 backdrop-blur-md">
          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-400 font-medium">Mean Time to Resolution</span>
            <span className="flex items-center gap-0.5 text-xs text-emerald-400 font-bold">
              <TrendingDown size={13} /> -62%
            </span>
          </div>
          <h3 className="mt-2 text-2xl font-bold text-white font-mono">32 min</h3>
          <p className="text-[11px] text-slate-400 mt-1">Down from 84 min baseline</p>
        </div>

        <div className="rounded-xl border border-slate-800/80 bg-slate-900/60 p-4 backdrop-blur-md">
          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-400 font-medium">Mean Time to Detect (MTTD)</span>
            <span className="flex items-center gap-0.5 text-xs text-emerald-400 font-bold">
              <TrendingDown size={13} /> -44%
            </span>
          </div>
          <h3 className="mt-2 text-2xl font-bold text-white font-mono">4.2 min</h3>
          <p className="text-[11px] text-slate-400 mt-1">Automated anomaly monitors</p>
        </div>

        <div className="rounded-xl border border-slate-800/80 bg-slate-900/60 p-4 backdrop-blur-md">
          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-400 font-medium">AI Recalls Accepted</span>
            <span className="flex items-center gap-0.5 text-xs text-emerald-400 font-bold">
              <TrendingUp size={13} /> +12%
            </span>
          </div>
          <h3 className="mt-2 text-2xl font-bold text-indigo-400 font-mono">89.4%</h3>
          <p className="text-[11px] text-slate-400 mt-1">Engineer approval rate</p>
        </div>

        <div className="rounded-xl border border-slate-800/80 bg-slate-900/60 p-4 backdrop-blur-md">
          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-400 font-medium">Knowledge Reuse Rate</span>
            <span className="flex items-center gap-0.5 text-xs text-emerald-400 font-bold">
              <TrendingUp size={13} /> +40%
            </span>
          </div>
          <h3 className="mt-2 text-2xl font-bold text-purple-400 font-mono">78%</h3>
          <p className="text-[11px] text-slate-400 mt-1">Incidents resolved via prior memory</p>
        </div>
      </div>

      {/* Chart Row 1: MTTR Reduction Curve & Incident Volume */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* MTTR Reduction Chart (The Core USP Proof!) */}
        <div className="rounded-2xl border border-slate-800/80 bg-slate-900/60 p-5 backdrop-blur-md">
          <div className="flex items-center justify-between border-b border-slate-800/80 pb-3">
            <div>
              <h3 className="text-sm font-semibold text-white">
                MTTR Reduction vs Memory Growth
              </h3>
              <p className="text-xs text-slate-400">
                Resolution duration drops monotonically as organizational memory compounds
              </p>
            </div>
            <span className="rounded-full bg-emerald-500/10 px-2 py-0.5 text-[10px] font-bold text-emerald-400 border border-emerald-500/20">
              62% DROP
            </span>
          </div>

          <div className="mt-6 space-y-3">
            {analytics.mttrTrend.map((item) => {
              const maxMinutes = 90;
              const widthPct = Math.round((item.mttrMinutes / maxMinutes) * 100);

              return (
                <div key={item.month} className="space-y-1">
                  <div className="flex justify-between text-xs font-mono">
                    <span className="text-slate-300 font-semibold">{item.month} 2026</span>
                    <div className="flex items-center gap-3">
                      <span className="text-indigo-400">{item.memoryEntries} memories</span>
                      <span className="text-white font-bold">{item.mttrMinutes} min MTTR</span>
                    </div>
                  </div>
                  <div className="h-2 w-full bg-slate-800 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-indigo-500 to-emerald-400 rounded-full transition-all duration-500"
                      style={{ width: `${widthPct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-5 rounded-xl border border-indigo-500/20 bg-indigo-950/20 p-3 text-xs text-indigo-200">
            <span className="font-semibold text-white">Insight: </span>
            Every 200 new memories added to RecallOps reduced team-wide MTTR by approximately 11 minutes.
          </div>
        </div>

        {/* Severity Distribution & Service Health */}
        <div className="rounded-2xl border border-slate-800/80 bg-slate-900/60 p-5 backdrop-blur-md space-y-4">
          <div className="border-b border-slate-800/80 pb-3">
            <h3 className="text-sm font-semibold text-white">Incident Severity Distribution</h3>
            <p className="text-xs text-slate-400">Total incidents handled over selected period</p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
            {analytics.severityDistribution.map((sev) => (
              <div
                key={sev.severity}
                className="rounded-xl border border-slate-800 bg-slate-850/60 p-3"
              >
                <span className="text-xs font-bold" style={{ color: sev.color }}>
                  {sev.severity}
                </span>
                <p className="mt-1 text-2xl font-bold text-white font-mono">{sev.count}</p>
                <span className="text-[10px] text-slate-400">{sev.percentage}% of total</span>
              </div>
            ))}
          </div>

          <div className="pt-2">
            <h4 className="text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
              Top Affected Services & Health Score
            </h4>
            <div className="space-y-2">
              {analytics.serviceHealthScore.slice(0, 5).map((srv) => (
                <div
                  key={srv.service}
                  className="flex items-center justify-between rounded-lg bg-slate-850/40 px-3 py-2 text-xs border border-slate-800/60"
                >
                  <span className="font-medium text-slate-200">{srv.service}</span>
                  <div className="flex items-center gap-4 text-[11px] text-slate-400">
                    <span>{srv.incidentCount} incidents</span>
                    <span>Avg MTTR: {srv.mttrMin}m</span>
                    <span className="font-mono text-emerald-400 font-bold">{srv.healthPercent}%</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Chart Row 2: Most Reused Runbooks & Compounding Knowledge */}
      <div className="rounded-2xl border border-slate-800/80 bg-slate-900/60 p-5 backdrop-blur-md space-y-4">
        <div className="border-b border-slate-800/80 pb-3">
          <h3 className="text-sm font-semibold text-white">Most Reused Runbooks in Memory</h3>
          <p className="text-xs text-slate-400">
            Playbooks with highest automated AI recall matches and execution success rates
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {analytics.runbookUsage.map((rb) => (
            <div
              key={rb.runbookId}
              className="rounded-xl border border-slate-800 bg-slate-850/60 p-4 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-bold text-indigo-400">{rb.runbookId}</span>
                  <span className="rounded bg-emerald-500/10 px-2 py-0.5 text-[10px] font-bold text-emerald-400 border border-emerald-500/20">
                    {rb.successRate}% Success
                  </span>
                </div>
                <h4 className="mt-2 text-xs font-bold text-white">{rb.title}</h4>
              </div>
              <div className="mt-3 flex items-center justify-between text-[11px] text-slate-400 border-t border-slate-800 pt-2">
                <span>Executed: <strong className="text-slate-200">{rb.timesUsed} times</strong></span>
                <span className="text-indigo-400 font-semibold">Active in Memory</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
