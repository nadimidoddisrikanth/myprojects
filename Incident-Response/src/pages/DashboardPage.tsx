import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  PlusCircle,
  AlertOctagon,
  ShieldAlert,
  CheckCircle2,
  Clock,
  BrainCircuit,
  Database,
  Sparkles,
  ArrowRight,
  TrendingUp,
  Zap
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useIncidents } from '../context/IncidentContext';
import { MetricCard } from '../components/common/MetricCard';
import { SystemHealthBanner } from '../components/dashboard/SystemHealthBanner';
import { ResponsePipelineVisual } from '../components/dashboard/ResponsePipelineVisual';
import { AIRecallHighlight } from '../components/dashboard/AIRecallHighlight';
import { ActiveIncidentsTable } from '../components/dashboard/ActiveIncidentsTable';
import { ActivityTimeline } from '../components/dashboard/ActivityTimeline';
import { KnowledgeGrowthChart } from '../components/dashboard/KnowledgeGrowthChart';
import { INITIAL_ANALYTICS } from '../data/mockAnalytics';

export const DashboardPage: React.FC = () => {
  const { user } = useAuth();
  const { activeIncidents, memoryStats, incidents } = useIncidents();
  const navigate = useNavigate();

  const criticalCount = activeIncidents.filter((i) => i.severity === 'critical').length;
  const resolvedCount = incidents.filter((i) => i.status === 'resolved').length;

  return (
    <div className="space-y-6">
      {/* Top Welcome Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white">
            Good morning, {user?.name || 'Engineer'}
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Here&apos;s what&apos;s happening across your incident environment.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate('/incidents/new')}
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 px-4 py-2.5 text-xs font-bold text-white shadow-lg shadow-indigo-500/25 hover:from-indigo-500 hover:to-purple-500 transition-all cursor-pointer"
          >
            <PlusCircle size={16} />
            <span>+ New Incident</span>
          </button>
        </div>
      </div>

      {/* A. System Health Banner */}
      <SystemHealthBanner />

      {/* B. Key Metrics KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3.5">
        <MetricCard
          title="Active Incidents"
          value={activeIncidents.length}
          change="-25%"
          trend="down"
          comparisonText="vs yesterday"
          icon={AlertOctagon}
          accentColor="indigo"
        />
        <MetricCard
          title="Critical Incidents"
          value={criticalCount}
          change="1 Active"
          trend={criticalCount > 0 ? 'down' : 'neutral'}
          comparisonText="US-East region"
          icon={ShieldAlert}
          accentColor="rose"
        />
        <MetricCard
          title="Resolved Today"
          value={18 + (resolvedCount > 10 ? resolvedCount - 10 : 0)}
          change="+4"
          trend="up"
          comparisonText="vs avg"
          icon={CheckCircle2}
          accentColor="emerald"
        />
        <MetricCard
          title="Avg. Resolution"
          value="32 min"
          change="-62%"
          trend="up"
          comparisonText="from 84 min MTTR"
          icon={Clock}
          accentColor="cyan"
        />
        <MetricCard
          title="Knowledge Reuse"
          value="78%"
          change={`+${memoryStats.growthPercent}%`}
          trend="up"
          comparisonText="runbook match"
          icon={Zap}
          accentColor="amber"
        />
        <MetricCard
          title="Memory Entries"
          value={memoryStats.total}
          change="+18%"
          trend="up"
          comparisonText="compounding memory"
          icon={BrainCircuit}
          accentColor="purple"
        />
      </div>

      {/* D. AI Recall Section (Visually Outstanding) */}
      <AIRecallHighlight />

      {/* E. Incident Response Pipeline (Interactive 7-Stage Workflow) */}
      <ResponsePipelineVisual />

      {/* C. Active Incidents Table */}
      <ActiveIncidentsTable incidents={incidents} />

      {/* F & G: Recent Activity & Knowledge Growth Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ActivityTimeline />
        <KnowledgeGrowthChart />
      </div>
    </div>
  );
};
