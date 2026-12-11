import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  AlertOctagon,
  BrainCircuit,
  Clock,
  CheckCircle2,
  BookOpen,
  Sparkles,
  Server,
  Layers,
  ChevronLeft,
  Terminal,
  Copy,
  Check,
  UserCheck,
  ShieldAlert,
  ArrowRight,
  ExternalLink,
  Cpu,
  Bot
} from 'lucide-react';
import { useIncidents } from '../context/IncidentContext';
import { useAIAgent } from '../context/AIAgentContext';
import { SeverityBadge } from '../components/common/SeverityBadge';
import { StatusBadge } from '../components/common/StatusBadge';
import { AIAnalysisPanel } from '../components/incident/AIAnalysisPanel';
import { SimilarIncidentsList } from '../components/incident/SimilarIncidentsList';
import { RecommendedResolutionCard } from '../components/incident/RecommendedResolutionCard';
import { IncidentTimeline } from '../components/incident/IncidentTimeline';
import { ResolveIncidentModal } from '../components/incident/ResolveIncidentModal';
import { RunbookPreviewModal } from '../components/incident/RunbookPreviewModal';
import { formatRelativeTime, formatDateTime } from '../utils/formatters';
import { IncidentStatus } from '../types';

export const IncidentDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { getIncidentById, updateIncidentStatus, addTimelineNote, resolveIncidentWithLearning } =
    useIncidents();
  const { openChat } = useAIAgent();

  const incident = id ? getIncidentById(id) : undefined;

  const [isResolveModalOpen, setIsResolveModalOpen] = useState(false);
  const [selectedRunbookId, setSelectedRunbookId] = useState<string | null>(null);
  const [logsCopied, setLogsCopied] = useState(false);
  const [isLogsExpanded, setIsLogsExpanded] = useState(true);

  if (!incident) {
    return (
      <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-12 text-center">
        <AlertOctagon size={36} className="mx-auto text-rose-400" />
        <h2 className="mt-4 text-base font-bold text-white">Incident Not Found</h2>
        <p className="mt-1 text-xs text-slate-400">
          The requested incident ID &ldquo;{id}&rdquo; does not exist.
        </p>
        <button
          onClick={() => navigate('/incidents')}
          className="mt-6 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white"
        >
          Return to Incidents
        </button>
      </div>
    );
  }

  const handleCopyLogs = () => {
    if (incident.technicalLogs) {
      navigator.clipboard.writeText(incident.technicalLogs);
      setLogsCopied(true);
      setTimeout(() => setLogsCopied(false), 2000);
    }
  };

  const handleStatusChange = (newStatus: IncidentStatus) => {
    if (newStatus === 'resolved') {
      setIsResolveModalOpen(true);
    } else {
      updateIncidentStatus(incident.id, newStatus);
    }
  };

  return (
    <div className="space-y-6">
      {/* Back button & Breadcrumb */}
      <div className="flex items-center justify-between">
        <button
          onClick={() => navigate('/incidents')}
          className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-white transition-colors"
        >
          <ChevronLeft size={16} />
          <span>Back to All Incidents</span>
        </button>

        <div className="flex items-center gap-2">
          <span className="text-xs text-slate-400">Status:</span>
          <select
            value={incident.status}
            onChange={(e) => handleStatusChange(e.target.value as IncidentStatus)}
            className="rounded-lg border border-slate-800 bg-slate-900 px-3 py-1 text-xs font-semibold text-white focus:border-indigo-500 focus:outline-none"
          >
            <option value="investigating">Investigating</option>
            <option value="identified">Identified</option>
            <option value="mitigating">Mitigating</option>
            <option value="monitoring">Monitoring</option>
            <option value="resolved">Resolved</option>
          </select>
        </div>
      </div>

      {/* Hero Header Card */}
      <div className="rounded-2xl border border-slate-800/80 bg-slate-900/60 p-5 sm:p-6 backdrop-blur-md">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="font-mono text-lg font-bold text-indigo-400">{incident.id}</span>
              <SeverityBadge severity={incident.severity} size="md" />
              <StatusBadge status={incident.status} size="md" />
              <span className="rounded-md border border-slate-800 bg-slate-850 px-2 py-0.5 text-xs text-slate-300">
                {incident.service}
              </span>
              <span className="rounded-md border border-slate-800 bg-slate-850 px-2 py-0.5 text-xs text-slate-400 uppercase">
                {incident.environment}
              </span>
            </div>

            <h1 className="mt-3 text-xl sm:text-2xl font-bold tracking-tight text-white">
              {incident.title}
            </h1>
            <p className="mt-1 text-xs text-slate-400 leading-relaxed max-w-3xl">
              {incident.description}
            </p>
          </div>

          {/* Action CTAs */}
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              onClick={() =>
                openChat(
                  `How do I resolve incident ${incident.id} (${incident.title})? Please prefer the best step-by-step solution, commands, and runbooks.`,
                  incident.id
                )
              }
              className="flex items-center gap-1.5 rounded-xl border border-indigo-500/40 bg-gradient-to-r from-indigo-900/60 to-purple-900/60 px-3.5 py-2.5 text-xs font-semibold text-indigo-200 hover:border-indigo-400 hover:text-white transition-all cursor-pointer shadow-sm"
            >
              <Bot size={15} className="text-indigo-400" />
              <span>Chat with Incident AI</span>
            </button>

            <button
              onClick={() => navigate('/learning')}
              className="flex items-center gap-1.5 rounded-xl border border-purple-500/30 bg-purple-500/10 px-3.5 py-2.5 text-xs font-semibold text-purple-300 hover:bg-purple-500/20 transition-all cursor-pointer"
            >
              <Cpu size={15} className="text-purple-400" />
              <span>Train Model with Incident</span>
            </button>

            {incident.status !== 'resolved' ? (
              <button
                onClick={() => setIsResolveModalOpen(true)}
                className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-emerald-600 to-indigo-600 px-4 py-2.5 text-xs font-bold text-white shadow-lg shadow-emerald-500/20 hover:from-emerald-500 hover:to-indigo-500 transition-all cursor-pointer"
              >
                <CheckCircle2 size={16} />
                <span>Resolve & Store Learning</span>
              </button>
            ) : (
              <div className="flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-2 text-xs font-semibold text-emerald-300">
                <CheckCircle2 size={16} />
                <span>Resolved & Saved in Organizational Memory</span>
              </div>
            )}
          </div>
        </div>

        {/* Metadata Sub-bar */}
        <div className="mt-6 grid grid-cols-2 sm:grid-cols-4 gap-3 border-t border-slate-800/80 pt-4 text-xs">
          <div>
            <span className="text-slate-400 block text-[11px]">Detected At</span>
            <span className="font-mono text-slate-200">{formatDateTime(incident.detectedAt)}</span>
          </div>
          <div>
            <span className="text-slate-400 block text-[11px]">Assigned Engineer</span>
            <span className="text-slate-200 font-medium">{incident.assignedTo}</span>
          </div>
          <div>
            <span className="text-slate-400 block text-[11px]">Reporter Source</span>
            <span className="text-slate-200">{incident.reporter}</span>
          </div>
          <div>
            <span className="text-slate-400 block text-[11px]">Affected Users</span>
            <span className="font-bold text-amber-400 font-mono">
              ~{incident.affectedUsers.toLocaleString()} sessions
            </span>
          </div>
        </div>
      </div>

      {/* AI Analysis Panel */}
      <AIAnalysisPanel analysis={incident.aiAnalysis} incidentId={incident.id} />

      {/* Recommended Resolution Card (High-visibility AI recommendation) */}
      {incident.aiAnalysis && (
        <RecommendedResolutionCard
          analysis={incident.aiAnalysis}
          onApplyResolution={() => {
            updateIncidentStatus(incident.id, 'mitigating');
            addTimelineNote(
              incident.id,
              'Applied AI-recommended resolution: Increased connection pool to 100 and initiated worker rolling restart.'
            );
          }}
          onViewRunbook={(rbId) => setSelectedRunbookId(rbId)}
        />
      )}

      {/* Recalled Similar Incidents */}
      {incident.aiAnalysis && (
        <SimilarIncidentsList
          similarIncidents={incident.aiAnalysis.similarIncidents}
          onSelectRunbook={(rbId) => setSelectedRunbookId(rbId)}
        />
      )}

      {/* Technical Logs / Stack Trace Terminal Viewer */}
      {incident.technicalLogs && (
        <div className="rounded-2xl border border-slate-800/80 bg-slate-900/60 p-5 backdrop-blur-md">
          <div className="flex items-center justify-between border-b border-slate-800/80 pb-3">
            <div className="flex items-center gap-2">
              <Terminal size={16} className="text-cyan-400" />
              <h3 className="text-sm font-semibold text-white">Diagnostic Logs & Stack Traces</h3>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={handleCopyLogs}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-800 px-2.5 py-1 text-[11px] font-medium text-slate-300 hover:bg-slate-750"
              >
                {logsCopied ? (
                  <>
                    <Check size={12} className="text-emerald-400" />
                    <span className="text-emerald-400">Copied</span>
                  </>
                ) : (
                  <>
                    <Copy size={12} />
                    <span>Copy Logs</span>
                  </>
                )}
              </button>
            </div>
          </div>
          <div className="mt-3 rounded-xl bg-slate-950 p-4 border border-slate-800 font-mono text-[11px] text-cyan-200/90 overflow-x-auto max-h-64">
            <pre className="whitespace-pre">{incident.technicalLogs}</pre>
          </div>
        </div>
      )}

      {/* Incident Timeline */}
      <IncidentTimeline
        timeline={incident.timeline}
        onAddNote={(note) => addTimelineNote(incident.id, note)}
      />

      {/* Modals */}
      <ResolveIncidentModal
        isOpen={isResolveModalOpen}
        onClose={() => setIsResolveModalOpen(false)}
        incident={incident}
        onConfirmResolve={(learningData) => {
          resolveIncidentWithLearning(incident.id, learningData);
        }}
      />

      <RunbookPreviewModal
        isOpen={!!selectedRunbookId}
        onClose={() => setSelectedRunbookId(null)}
        runbookId={selectedRunbookId}
      />
    </div>
  );
};
