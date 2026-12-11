import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  BookOpen,
  Search,
  Filter,
  CheckCircle2,
  Clock,
  Layers,
  ChevronRight,
  Zap,
  Terminal,
  ArrowRight
} from 'lucide-react';
import { mockRunbookService } from '../services/mockRunbookService';
import { Runbook } from '../types';

export const RunbooksPage: React.FC = () => {
  const navigate = useNavigate();
  const runbooks = mockRunbookService.getRunbooks();

  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');

  const filtered = runbooks.filter((rb) => {
    const matchesSearch =
      rb.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      rb.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      rb.service.toLowerCase().includes(searchTerm.toLowerCase()) ||
      rb.purpose.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesCat = categoryFilter === 'all' || rb.category === categoryFilter;
    return matchesSearch && matchesCat;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800/80 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold tracking-tight text-white">Automated Runbooks</h1>
            <span className="rounded-full bg-indigo-500/20 px-2.5 py-0.5 text-[10px] font-bold text-indigo-300 border border-indigo-500/30">
              REMEDIATION PLAYBOOKS
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Battle-tested remediation procedures curated from historical incident resolutions.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs text-indigo-400 font-semibold bg-indigo-500/10 px-3 py-1.5 rounded-xl border border-indigo-500/20">
            {runbooks.length} Active Runbooks
          </span>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative flex-1">
          <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search runbook title, command, service, or failure mode..."
            className="w-full rounded-xl border border-slate-800 bg-slate-900/80 pl-9 pr-4 py-2 text-xs text-white placeholder-slate-400 focus:border-indigo-500 focus:outline-none"
          />
        </div>

        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="rounded-xl border border-slate-800 bg-slate-900/80 px-3 py-2 text-xs text-slate-300 focus:border-indigo-500 focus:outline-none"
        >
          <option value="all">All Categories</option>
          <option value="Database">Database</option>
          <option value="Authentication">Authentication</option>
          <option value="Networking">Networking</option>
          <option value="Performance">Performance</option>
          <option value="Infrastructure">Infrastructure</option>
        </select>
      </div>

      {/* Runbooks Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filtered.map((rb) => (
          <div
            key={rb.id}
            onClick={() => navigate(`/runbooks/${rb.id}`)}
            className="group rounded-2xl border border-slate-800/80 bg-slate-900/60 p-5 backdrop-blur-md hover:border-indigo-500/40 hover:bg-slate-800/40 cursor-pointer transition-all flex flex-col justify-between"
          >
            <div>
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs font-bold text-indigo-400 group-hover:text-indigo-300">
                    {rb.id}
                  </span>
                  <span className="rounded bg-slate-800 px-2 py-0.5 text-[10px] font-semibold text-slate-300 border border-slate-700">
                    {rb.category}
                  </span>
                  <span className="rounded bg-slate-800/60 px-2 py-0.5 text-[10px] text-slate-400">
                    {rb.service}
                  </span>
                </div>

                <div className="flex items-center gap-1.5 rounded-lg bg-emerald-500/10 px-2.5 py-0.5 text-xs font-bold text-emerald-400 border border-emerald-500/20">
                  <Zap size={12} />
                  <span>{rb.successRate}% Success</span>
                </div>
              </div>

              <h3 className="mt-2 text-sm font-semibold text-white group-hover:text-indigo-300 transition-colors">
                {rb.title}
              </h3>
              <p className="mt-1 text-xs text-slate-400 line-clamp-2 leading-relaxed">
                {rb.purpose}
              </p>

              {/* Steps overview */}
              <div className="mt-3.5 flex items-center gap-3 text-xs text-slate-400">
                <span className="flex items-center gap-1">
                  <Terminal size={12} className="text-cyan-400" />
                  <strong>{rb.steps.length} Steps</strong>
                </span>
                <span>•</span>
                <span>Executed {rb.executionCount}x</span>
                <span>•</span>
                <span>Last: {rb.lastUsed}</span>
              </div>
            </div>

            <div className="mt-4 flex items-center justify-between border-t border-slate-800/80 pt-3 text-xs">
              <span className="text-[11px] text-slate-400">
                Related: {rb.relatedIncidents.join(', ')}
              </span>
              <span className="text-indigo-400 flex items-center gap-1 font-semibold group-hover:translate-x-1 transition-transform">
                <span>Open Runbook</span>
                <ChevronRight size={14} />
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
