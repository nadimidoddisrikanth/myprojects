import React from 'react';
import { Server, Activity, AlertTriangle, CheckCircle2, ChevronRight } from 'lucide-react';
import { useIncidents } from '../../context/IncidentContext';
import { NavLink } from 'react-router-dom';

export const SystemHealthBanner: React.FC = () => {
  const { services, activeIncidents } = useIncidents();

  const hasDegraded = services.some((s) => s.status === 'degraded' || s.status === 'outage');
  const degradedService = services.find((s) => s.status === 'degraded');

  return (
    <div className="rounded-xl border border-slate-800/80 bg-slate-900/60 p-4 sm:p-5 backdrop-blur-md">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800/80 pb-4">
        <div className="flex items-center gap-3">
          <div
            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border ${
              hasDegraded
                ? 'border-amber-500/30 bg-amber-500/10 text-amber-400'
                : 'border-emerald-500/30 bg-emerald-500/10 text-emerald-400'
            }`}
          >
            {hasDegraded ? <AlertTriangle size={20} /> : <CheckCircle2 size={20} />}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-semibold text-white">System Status</h3>
              <span
                className={`inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-xs font-semibold ${
                  hasDegraded
                    ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                    : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                }`}
              >
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    hasDegraded ? 'bg-amber-400 animate-ping' : 'bg-emerald-400'
                  }`}
                />
                {hasDegraded ? 'Degraded Performance' : 'All Systems Operational'}
              </span>
            </div>
            <p className="mt-0.5 text-xs text-slate-400">
              {hasDegraded
                ? `${degradedService?.name} is experiencing elevated latency. AI recall matching active.`
                : 'All production clusters operating within expected telemetry thresholds.'}
            </p>
          </div>
        </div>

        {hasDegraded && activeIncidents.length > 0 && (
          <NavLink
            to={`/incidents/${activeIncidents[0].id}`}
            className="inline-flex items-center gap-2 rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-1.5 text-xs font-medium text-amber-300 hover:bg-amber-500/20 transition-colors"
          >
            <span>Active Incident: {activeIncidents[0].id}</span>
            <ChevronRight size={14} />
          </NavLink>
        )}
      </div>

      {/* Services Grid */}
      <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-2.5">
        {services.slice(0, 4).map((srv) => (
          <div
            key={srv.name}
            className={`rounded-lg border p-2.5 transition-colors ${
              srv.status === 'degraded'
                ? 'border-amber-500/30 bg-amber-500/5'
                : 'border-slate-800/60 bg-slate-850/40'
            }`}
          >
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-slate-300 truncate">{srv.name}</span>
              <span
                className={`h-2 w-2 rounded-full ${
                  srv.status === 'operational'
                    ? 'bg-emerald-400'
                    : srv.status === 'degraded'
                    ? 'bg-amber-400 animate-pulse'
                    : 'bg-rose-500'
                }`}
              />
            </div>
            <div className="mt-2 flex items-center justify-between text-[11px] text-slate-400">
              <span>{srv.status === 'degraded' ? 'Degraded' : 'Operational'}</span>
              <span className="font-mono text-slate-400">{srv.latencyMs}ms</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
