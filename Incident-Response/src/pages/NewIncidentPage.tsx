import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  PlusCircle,
  BrainCircuit,
  Zap,
  Sparkles,
  ArrowRight,
  RotateCcw,
  CheckCircle2,
  AlertTriangle,
  Server,
  Layers,
  Terminal,
  ShieldAlert
} from 'lucide-react';
import { useIncidents } from '../context/IncidentContext';
import { mockAIService } from '../services/mockAIService';
import { ServiceName, Severity, Environment } from '../types';

export const NewIncidentPage: React.FC = () => {
  const navigate = useNavigate();
  const { createIncident, attachAIAnalysis } = useIncidents();

  // Form state
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [service, setService] = useState<ServiceName>('Payment API');
  const [environment, setEnvironment] = useState<Environment>('production');
  const [severity, setSeverity] = useState<Severity>('critical');
  const [detectedAt, setDetectedAt] = useState(new Date().toISOString().slice(0, 16));
  const [affectedUsers, setAffectedUsers] = useState<number>(14200);
  const [errorMessage, setErrorMessage] = useState('');
  const [technicalLogs, setTechnicalLogs] = useState('');
  const [tags, setTags] = useState<string[]>(['Payment API', 'Postgres', 'HikariCP', 'Latency', 'P1']);
  const [tagInput, setTagInput] = useState('');

  // AI Multi-step loading state
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [currentStepMessage, setCurrentStepMessage] = useState('');

  const servicesList: ServiceName[] = [
    'Payment API',
    'Authentication',
    'Database (PostgreSQL)',
    'API Gateway',
    'Order Service',
    'Cache Layer (Redis)',
    'Notification Service',
    'Inventory Service',
    'User Service'
  ];

  const handleQuickFillDemo = () => {
    setTitle('Payment API Latency Spike & Worker Starvation');
    setDescription(
      'Elevated checkout latency observed on US-East production cluster. Checkout response times have exceeded 2,400ms, with HikariCP connection pool timeouts and cascading 504 errors on the gateway.'
    );
    setService('Payment API');
    setEnvironment('production');
    setSeverity('critical');
    setAffectedUsers(14200);
    setErrorMessage(
      'org.postgresql.util.PSQLException: Connection to 10.0.4.12:5432 refused / HikariPool-1 - Connection is not available, request timed out after 30000ms'
    );
    setTechnicalLogs(
      `[2026-09-28 09:41:58.102 UTC] WARN  [payment-service,c184,span-91] com.zaxxer.hikari.pool.HikariPool: HikariPool-1 - Connection is not available, request timed out after 30005ms.
[2026-09-28 09:42:01.320 UTC] ERROR [payment-service,c184,span-92] c.r.p.controllers.CheckoutController: Failed to complete authorization for intent_99214: DbTimeoutException
[2026-09-28 09:42:03.441 UTC] WARN  [ingress-envoy,c184] upstream response timeout: 504 Gateway Timeout on POST /v1/payments/process
[2026-09-28 09:42:06.882 UTC] ERROR [payment-worker-84b8d7] org.postgresql.util.PSQLException: FATAL: remaining connection slots are reserved for non-replication superuser connections
[2026-09-28 09:42:10.155 UTC] ALERT [Prometheus-Alertmanager] Service: payment-api, Metric: http_requests_p99_latency_seconds > 2.0s for 3m`
    );
    setTags(['Payment API', 'Postgres', 'HikariCP', 'Latency', 'P1']);
  };

  const handleAddTag = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && tagInput.trim()) {
      e.preventDefault();
      if (!tags.includes(tagInput.trim())) {
        setTags([...tags, tagInput.trim()]);
      }
      setTagInput('');
    }
  };

  const handleRemoveTag = (tagToRemove: string) => {
    setTags(tags.filter((t) => t !== tagToRemove));
  };

  const handleAnalyzeAndSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    setIsAnalyzing(true);
    setCurrentStepIndex(1);
    setCurrentStepMessage('Understanding incident context & log traces...');

    try {
      // 1. Create incident object in local state
      const created = createIncident({
        title,
        description,
        service,
        environment,
        severity,
        detectedAt,
        affectedUsers,
        errorMessage,
        technicalLogs,
        tags
      });

      // 2. Multi-step AI analysis simulation
      const analysis = await mockAIService.analyzeIncident(
        {
          title,
          description,
          service,
          environment,
          severity,
          technicalLogs
        },
        (step, total, msg) => {
          setCurrentStepIndex(step);
          setCurrentStepMessage(msg);
        }
      );

      // 3. Attach AI analysis to incident
      attachAIAnalysis(created.id, analysis);

      // 4. Navigate to incident detail page
      navigate(`/incidents/${created.id}`);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const analysisSteps = [
    { num: 1, label: 'Context Parsing', text: 'Understanding incident context & log traces' },
    { num: 2, label: 'Memory Search', text: 'Searching organizational memory across 1,284 historical post-mortems' },
    { num: 3, label: 'Vector Matching', text: 'Comparing historical vector embeddings & root causes' },
    { num: 4, label: 'Synthesis', text: 'Synthesizing tailored resolution & runbook matching' }
  ];

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800/80 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold tracking-tight text-white">Create New Incident</h1>
            <span className="rounded-full bg-indigo-500/20 px-2 py-0.5 text-[10px] font-bold text-indigo-300 border border-indigo-500/30">
              AI RECALL ENGINE
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Log an active service disruption to trigger automated diagnostic recall across organizational memory.
          </p>
        </div>

        {/* Quick Fill Demo Scenario Button */}
        <button
          type="button"
          onClick={handleQuickFillDemo}
          className="inline-flex items-center gap-2 rounded-xl border border-purple-500/40 bg-purple-500/10 px-3.5 py-2 text-xs font-semibold text-purple-300 hover:bg-purple-500/20 transition-all shadow-md shadow-purple-500/10 cursor-pointer self-start sm:self-auto"
        >
          <Sparkles size={14} className="text-purple-400 animate-pulse" />
          <span>Quick-Fill Demo Scenario</span>
        </button>
      </div>

      {/* AI Analysis Modal / Progress Overlay */}
      {isAnalyzing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md">
          <div className="w-full max-w-lg rounded-2xl border border-indigo-500/40 bg-[#0B0F19] p-6 sm:p-8 shadow-2xl text-center space-y-6">
            <div className="relative mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-tr from-indigo-600 to-purple-600 text-white shadow-xl shadow-indigo-500/30">
              <BrainCircuit size={32} className="animate-pulse" />
              <span className="absolute -top-1 -right-1 flex h-4 w-4">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-4 w-4 bg-cyan-400"></span>
              </span>
            </div>

            <div>
              <h3 className="text-lg font-bold text-white">RecallOps Neural Diagnostic In Progress</h3>
              <p className="text-xs text-indigo-300 mt-1">{currentStepMessage}</p>
            </div>

            {/* Stepper progress */}
            <div className="space-y-3 text-left">
              {analysisSteps.map((st) => {
                const isPassed = currentStepIndex > st.num;
                const isCurrent = currentStepIndex === st.num;

                return (
                  <div
                    key={st.num}
                    className={`flex items-center gap-3 rounded-xl border p-3 transition-colors ${
                      isPassed
                        ? 'border-emerald-500/30 bg-emerald-500/5 text-emerald-300'
                        : isCurrent
                        ? 'border-indigo-500/50 bg-indigo-950/30 text-white shadow-md'
                        : 'border-slate-800 bg-slate-900/40 text-slate-400'
                    }`}
                  >
                    <div
                      className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                        isPassed
                          ? 'bg-emerald-500 text-white'
                          : isCurrent
                          ? 'bg-indigo-600 text-white animate-spin'
                          : 'bg-slate-800 text-slate-400'
                      }`}
                    >
                      {isPassed ? <CheckCircle2 size={14} /> : isCurrent ? <RotateCcw size={12} /> : st.num}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold">{st.label}</span>
                        <span className="text-[10px] font-mono">
                          {isPassed ? 'Completed ✓' : isCurrent ? 'Analyzing...' : 'Queued'}
                        </span>
                      </div>
                      <p className="text-[11px] opacity-80 mt-0.5 truncate">{st.text}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Main Incident Form */}
      <form onSubmit={handleAnalyzeAndSubmit} className="space-y-6">
        <div className="rounded-2xl border border-slate-800/80 bg-slate-900/60 p-5 sm:p-6 backdrop-blur-md space-y-4">
          <h3 className="text-sm font-semibold text-white uppercase tracking-wider">
            Incident Identification
          </h3>

          <div>
            <label className="block text-xs font-medium text-slate-300">
              Incident Title <span className="text-rose-400">*</span>
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Payment API Latency Spike & Worker Starvation"
              required
              className="mt-1.5 w-full rounded-xl border border-slate-800 bg-slate-950 px-3.5 py-2.5 text-xs text-white placeholder-slate-400 focus:border-indigo-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300">Description</label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe symptoms, customer impact, or observed degradation..."
              className="mt-1.5 w-full rounded-xl border border-slate-800 bg-slate-950 px-3.5 py-2.5 text-xs text-white placeholder-slate-400 focus:border-indigo-500 focus:outline-none"
            />
          </div>

          {/* Grid: Service, Environment, Severity, Affected Users */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-300">Service</label>
              <select
                value={service}
                onChange={(e) => setService(e.target.value as ServiceName)}
                className="mt-1.5 w-full rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-xs text-white focus:border-indigo-500 focus:outline-none"
              >
                {servicesList.map((srv) => (
                  <option key={srv} value={srv}>
                    {srv}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300">Environment</label>
              <select
                value={environment}
                onChange={(e) => setEnvironment(e.target.value as Environment)}
                className="mt-1.5 w-full rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-xs text-white focus:border-indigo-500 focus:outline-none"
              >
                <option value="production">Production</option>
                <option value="staging">Staging</option>
                <option value="development">Development</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300">Severity</label>
              <select
                value={severity}
                onChange={(e) => setSeverity(e.target.value as Severity)}
                className="mt-1.5 w-full rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-xs text-white focus:border-indigo-500 focus:outline-none"
              >
                <option value="critical">Critical (P1)</option>
                <option value="high">High (P2)</option>
                <option value="medium">Medium (P3)</option>
                <option value="low">Low (P4)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300">Estimated Users Affected</label>
              <input
                type="number"
                value={affectedUsers}
                onChange={(e) => setAffectedUsers(Number(e.target.value))}
                className="mt-1.5 w-full rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-xs text-white focus:border-indigo-500 focus:outline-none"
              />
            </div>
          </div>
        </div>

        {/* Technical Context & Logs */}
        <div className="rounded-2xl border border-slate-800/80 bg-slate-900/60 p-5 sm:p-6 backdrop-blur-md space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-white uppercase tracking-wider">
              Technical Context & Stack Traces
            </h3>
            <span className="text-[11px] text-slate-400">Used for vector embedding match</span>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300">Primary Error Message</label>
            <input
              type="text"
              value={errorMessage}
              onChange={(e) => setErrorMessage(e.target.value)}
              placeholder="e.g. HikariPool-1 - Connection is not available, request timed out after 30000ms"
              className="mt-1.5 w-full rounded-xl border border-slate-800 bg-slate-950 px-3.5 py-2.5 text-xs font-mono text-rose-300 placeholder-slate-400 focus:border-indigo-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300">
              Raw Logs / Stack Traces
            </label>
            <textarea
              rows={5}
              value={technicalLogs}
              onChange={(e) => setTechnicalLogs(e.target.value)}
              placeholder="Paste raw error log lines, JSON payloads, or thread dumps..."
              className="mt-1.5 w-full rounded-xl border border-slate-800 bg-slate-950 px-3.5 py-2.5 text-xs font-mono text-cyan-200 placeholder-slate-400 focus:border-indigo-500 focus:outline-none"
            />
          </div>

          {/* Tags */}
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">Tags</label>
            <div className="flex flex-wrap gap-1.5 mb-2">
              {tags.map((t) => (
                <span
                  key={t}
                  className="inline-flex items-center gap-1 rounded-md border border-indigo-500/30 bg-indigo-500/10 px-2 py-0.5 text-xs font-medium text-indigo-300"
                >
                  <span>{t}</span>
                  <button
                    type="button"
                    onClick={() => handleRemoveTag(t)}
                    className="text-indigo-400 hover:text-white"
                  >
                    &times;
                  </button>
                </span>
              ))}
            </div>
            <input
              type="text"
              value={tagInput}
              onChange={(e) => setTagInput(e.target.value)}
              onKeyDown={handleAddTag}
              placeholder="Type tag and press Enter..."
              className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3.5 py-2 text-xs text-white placeholder-slate-400 focus:border-indigo-500 focus:outline-none"
            />
          </div>
        </div>

        {/* Form Action Buttons */}
        <div className="flex items-center justify-between border-t border-slate-800/80 pt-4">
          <button
            type="button"
            onClick={() => navigate('/dashboard')}
            className="rounded-xl border border-slate-700 bg-slate-800 px-5 py-2.5 text-xs font-medium text-slate-300 hover:bg-slate-750 transition-colors"
          >
            Cancel
          </button>

          <button
            type="submit"
            className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 via-indigo-500 to-purple-600 px-6 py-2.5 text-xs font-bold text-white shadow-xl shadow-indigo-500/25 hover:from-indigo-500 hover:to-purple-500 transition-all cursor-pointer"
          >
            <BrainCircuit size={16} />
            <span>Analyze Incident with AI Recall</span>
            <ArrowRight size={14} />
          </button>
        </div>
      </form>
    </div>
  );
};
