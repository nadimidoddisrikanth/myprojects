import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  BrainCircuit,
  Search,
  Filter,
  Sparkles,
  Layers,
  ArrowRight,
  TrendingUp,
  CheckCircle2,
  Calendar,
  Zap,
  Tag,
  ShieldCheck,
  RotateCcw
} from 'lucide-react';
import { useIncidents } from '../context/IncidentContext';
import { mockMemoryService } from '../services/mockMemoryService';
import { SeverityBadge } from '../components/common/SeverityBadge';
import { formatRelativeTime } from '../utils/formatters';
import { MemoryEntry } from '../types';

export const MemoryPage: React.FC = () => {
  const navigate = useNavigate();
  const { memoryStats } = useIncidents();
  const [searchTerm, setSearchTerm] = useState('');
  const [serviceFilter, setServiceFilter] = useState('all');
  const [severityFilter, setSeverityFilter] = useState('all');
  const [selectedMemory, setSelectedMemory] = useState<MemoryEntry | null>(null);

  const memories = mockMemoryService.searchMemories(searchTerm, serviceFilter, severityFilter);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800/80 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold tracking-tight text-white">Incident Memory</h1>
            <span className="rounded-full bg-purple-500/20 px-2.5 py-0.5 text-[10px] font-bold text-purple-300 border border-purple-500/30">
              ORGANIZATIONAL HINDSIGHT
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Everything your organization has learned from past incidents.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs text-purple-400 font-semibold bg-purple-500/10 px-3 py-1.5 rounded-xl border border-purple-500/20">
            {memories.length} Memories Indexed
          </span>
        </div>
      </div>

      {/* Conceptual Diagram: Incidents -> Patterns -> Knowledge -> Better Recommendations */}
      <div className="rounded-2xl border border-indigo-500/30 bg-gradient-to-r from-indigo-950/40 via-purple-950/20 to-slate-900/60 p-5 backdrop-blur-md">
        <div className="flex items-center justify-between mb-3 border-b border-indigo-500/20 pb-2">
          <div className="flex items-center gap-2 text-xs font-bold text-white uppercase tracking-wider">
            <BrainCircuit size={15} className="text-indigo-400" />
            <span>Organizational Memory Cognitive Loop</span>
          </div>
          <span className="text-[11px] text-slate-400">Continuous Compounding Model</span>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-center">
          <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-3">
            <div className="text-[11px] font-bold text-rose-400">1. INCIDENTS</div>
            <p className="text-[11px] text-slate-300 mt-1">Real-time alerts, failures & log telemetry</p>
          </div>
          <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-3">
            <div className="text-[11px] font-bold text-indigo-400">2. PATTERNS</div>
            <p className="text-[11px] text-slate-300 mt-1">Vector clusters of recurring root causes</p>
          </div>
          <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-3">
            <div className="text-[11px] font-bold text-purple-400">3. KNOWLEDGE</div>
            <p className="text-[11px] text-slate-300 mt-1">Verified post-mortems & proven runbooks</p>
          </div>
          <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-3">
            <div className="text-[11px] font-bold text-emerald-400">4. RECOMMENDATIONS</div>
            <p className="text-[11px] text-slate-300 mt-1">Next incident resolved 62% faster</p>
          </div>
        </div>
      </div>

      {/* Memory Health Panel */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div className="rounded-xl border border-slate-800/80 bg-slate-900/60 p-4 backdrop-blur-md">
          <p className="text-xs text-slate-400 font-medium uppercase">Total Memories</p>
          <h3 className="mt-1 text-2xl font-bold text-white font-mono">{memoryStats.total}</h3>
          <span className="text-[11px] text-purple-400 mt-1 block">Full post-mortem corpus</span>
        </div>

        <div className="rounded-xl border border-slate-800/80 bg-slate-900/60 p-4 backdrop-blur-md">
          <p className="text-xs text-slate-400 font-medium uppercase">Validated Memories</p>
          <h3 className="mt-1 text-2xl font-bold text-emerald-400 font-mono">{memoryStats.validated}</h3>
          <span className="text-[11px] text-slate-400 mt-1 block">SRE peer-reviewed</span>
        </div>

        <div className="rounded-xl border border-slate-800/80 bg-slate-900/60 p-4 backdrop-blur-md">
          <p className="text-xs text-slate-400 font-medium uppercase">Reusable Resolutions</p>
          <h3 className="mt-1 text-2xl font-bold text-indigo-400 font-mono">{memoryStats.reusable}</h3>
          <span className="text-[11px] text-slate-400 mt-1 block">Automated runbook links</span>
        </div>

        <div className="rounded-xl border border-slate-800/80 bg-slate-900/60 p-4 backdrop-blur-md">
          <p className="text-xs text-slate-400 font-medium uppercase">Knowledge Growth</p>
          <h3 className="mt-1 text-2xl font-bold text-cyan-400 font-mono">+{memoryStats.growthPercent}%</h3>
          <span className="text-[11px] text-emerald-400 mt-1 block">Compounding monthly rate</span>
        </div>
      </div>

      {/* Search & Filter Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative flex-1">
          <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search incidents, root causes, resolutions, keywords..."
            className="w-full rounded-xl border border-slate-800 bg-slate-900/80 pl-9 pr-4 py-2 text-xs text-white placeholder-slate-400 focus:border-indigo-500 focus:outline-none"
          />
        </div>

        <div className="flex items-center gap-2">
          <select
            value={serviceFilter}
            onChange={(e) => setServiceFilter(e.target.value)}
            className="rounded-xl border border-slate-800 bg-slate-900/80 px-3 py-2 text-xs text-slate-300 focus:border-indigo-500 focus:outline-none"
          >
            <option value="all">All Services</option>
            <option value="Payment API">Payment API</option>
            <option value="Authentication">Authentication</option>
            <option value="Database (PostgreSQL)">Database</option>
            <option value="API Gateway">API Gateway</option>
            <option value="Cache Layer (Redis)">Cache Layer (Redis)</option>
            <option value="Order Service">Order Service</option>
            <option value="Notification Service">Notification Service</option>
          </select>

          <select
            value={severityFilter}
            onChange={(e) => setSeverityFilter(e.target.value)}
            className="rounded-xl border border-slate-800 bg-slate-900/80 px-3 py-2 text-xs text-slate-300 focus:border-indigo-500 focus:outline-none"
          >
            <option value="all">All Severities</option>
            <option value="critical">Critical</option>
            <option value="high">High</option>
            <option value="medium">Medium</option>
            <option value="low">Low</option>
          </select>
        </div>
      </div>

      {/* Memory Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {memories.map((m) => (
          <div
            key={m.id}
            className="rounded-2xl border border-slate-800/80 bg-slate-900/60 p-5 backdrop-blur-md hover:border-indigo-500/40 transition-all flex flex-col justify-between"
          >
            <div>
              {/* Header */}
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-bold text-purple-400">{m.id}</span>
                    <span className="text-slate-400 text-xs">•</span>
                    <span className="font-mono text-xs text-indigo-400">{m.sourceIncidentId}</span>
                    <SeverityBadge severity={m.severity} size="sm" />
                  </div>
                  <h3 className="mt-1 text-sm font-semibold text-white">{m.title}</h3>
                </div>

                <div className="text-right shrink-0">
                  <span className="rounded-lg bg-emerald-500/10 px-2 py-0.5 text-[10px] font-bold text-emerald-400 border border-emerald-500/20">
                    Reused {m.timesReused}x
                  </span>
                </div>
              </div>

              {/* Root Cause & Resolution */}
              <div className="mt-4 space-y-2.5 text-xs">
                <div className="rounded-lg bg-slate-950/60 p-3 border border-slate-850">
                  <span className="text-rose-400 font-semibold block mb-0.5">Root Cause:</span>
                  <p className="text-slate-300 leading-relaxed">{m.rootCause}</p>
                </div>

                <div className="rounded-lg bg-slate-950/60 p-3 border border-slate-850">
                  <span className="text-emerald-400 font-semibold block mb-0.5">Resolution:</span>
                  <p className="text-slate-300 leading-relaxed">{m.resolution}</p>
                </div>

                <div className="rounded-lg bg-indigo-950/20 p-3 border border-indigo-500/20">
                  <span className="text-indigo-300 font-semibold block mb-0.5">Lessons Learned:</span>
                  <p className="text-slate-200 leading-relaxed italic">&ldquo;{m.lessonsLearned}&rdquo;</p>
                </div>
              </div>

              {/* Tags */}
              <div className="mt-3 flex flex-wrap gap-1.5">
                {m.tags.map((t) => (
                  <span
                    key={t}
                    className="rounded-md border border-slate-800 bg-slate-850 px-2 py-0.5 text-[10px] text-slate-400 font-mono"
                  >
                    #{t}
                  </span>
                ))}
              </div>
            </div>

            {/* Footer */}
            <div className="mt-4 flex items-center justify-between border-t border-slate-800/60 pt-3 text-[11px] text-slate-400">
              <span>Author: <strong className="text-slate-300">{m.author}</strong></span>
              <button
                onClick={() => navigate(`/incidents/${m.sourceIncidentId}`)}
                className="text-indigo-400 hover:text-indigo-300 flex items-center gap-1 font-semibold"
              >
                <span>View Source Incident</span>
                <ArrowRight size={12} />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
