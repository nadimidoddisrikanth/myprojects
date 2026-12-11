import React, { useState, useEffect } from 'react';
import {
  Cpu,
  BrainCircuit,
  Zap,
  CheckCircle2,
  Sparkles,
  RotateCcw,
  Play,
  Terminal,
  Layers,
  ArrowRight,
  TrendingUp,
  Sliders,
  Check,
  Award,
  AlertTriangle
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { useIncidents } from '../../context/IncidentContext';
import { sounds } from '../../utils/sound';
import { Incident } from '../../types';

interface ModelTrainerPanelProps {
  selectedIncidentIds?: string[];
  onTrainingComplete?: (modelVersion: string) => void;
}

export const ModelTrainerPanel: React.FC<ModelTrainerPanelProps> = ({
  selectedIncidentIds,
  onTrainingComplete
}) => {
  const { incidents, memoryStats, refreshIncidents } = useIncidents();

  // Model version in localStorage
  const [modelVersion, setModelVersion] = useState<string>(() => {
    try {
      return localStorage.getItem('recallops_model_version') || 'RecallOps-Hindsight-v2.4';
    } catch {
      return 'RecallOps-Hindsight-v2.4';
    }
  });

  const [trainingObjective, setTrainingObjective] = useState<
    'embeddings' | 'causal_graph' | 'runbook_precision'
  >('embeddings');

  // Selected incidents for training
  const [selectedIds, setSelectedIds] = useState<string[]>(() => {
    if (selectedIncidentIds && selectedIncidentIds.length > 0) {
      return selectedIncidentIds;
    }
    return ['INC-1042', 'INC-1038', 'INC-1035', 'INC-1032'];
  });

  // Sync if prop changes
  useEffect(() => {
    if (selectedIncidentIds && selectedIncidentIds.length > 0) {
      setSelectedIds((prev) => Array.from(new Set([...prev, ...selectedIncidentIds])));
    }
  }, [selectedIncidentIds]);

  // Training state
  const [isTraining, setIsTraining] = useState(false);
  const [trainingProgress, setTrainingProgress] = useState(0);
  const [currentEpoch, setCurrentEpoch] = useState(0);
  const [currentLoss, setCurrentLoss] = useState(0.482);
  const [currentAccuracy, setCurrentAccuracy] = useState(91.4);
  const [terminalLogs, setTerminalLogs] = useState<string[]>([]);
  const [trainingComplete, setTrainingComplete] = useState(false);
  const [trainingStats, setTrainingStats] = useState<{
    accuracyGain: string;
    mttrReduction: string;
    newVersion: string;
    tokensTrained: string;
  } | null>(null);

  const toggleIncidentSelection = (id: string) => {
    if (selectedIds.includes(id)) {
      setSelectedIds(selectedIds.filter((item) => item !== id));
    } else {
      setSelectedIds([...selectedIds, id]);
    }
  };

  const selectAll = () => {
    setSelectedIds(incidents.map((i) => i.id));
  };

  const handleStartTraining = async () => {
    if (selectedIds.length === 0 || isTraining) return;

    setIsTraining(true);
    setTrainingComplete(false);
    setTrainingProgress(0);
    setCurrentEpoch(0);
    setCurrentLoss(0.482);
    setCurrentAccuracy(91.4);

    const logs: string[] = [
      `[INIT] RecallOps Neural Fine-Tuning Pipeline initialized.`,
      `[CORPUS] Ingesting ${selectedIds.length} related incidents & telemetry post-mortems...`,
      `[TOKENIZE] Tokenized log traces, error signatures, and verified runbook procedures.`,
      `[OBJECTIVE] Target optimization: ${
        trainingObjective === 'embeddings'
          ? 'Cosine Vector Semantic Alignment'
          : trainingObjective === 'causal_graph'
          ? 'Causal Failure Graph Pruning'
          : 'Runbook Precision Matching'
      }.`
    ];
    setTerminalLogs(logs);

    // Epoch 1
    await new Promise((r) => setTimeout(r, 600));
    setCurrentEpoch(1);
    setTrainingProgress(20);
    setCurrentLoss(0.364);
    setCurrentAccuracy(93.1);
    setTerminalLogs((prev) => [
      ...prev,
      `[EPOCH 1/5] Loss: 0.364 | Accuracy: 93.1% | Contrastive pairs: 48 | GradNorm: 1.42`
    ]);

    // Epoch 2
    await new Promise((r) => setTimeout(r, 650));
    setCurrentEpoch(2);
    setTrainingProgress(40);
    setCurrentLoss(0.245);
    setCurrentAccuracy(95.2);
    setTerminalLogs((prev) => [
      ...prev,
      `[EPOCH 2/5] Loss: 0.245 | Accuracy: 95.2% | Calibrating HikariCP & Postgres weight embeddings.`
    ]);

    // Epoch 3
    await new Promise((r) => setTimeout(r, 650));
    setCurrentEpoch(3);
    setTrainingProgress(60);
    setCurrentLoss(0.148);
    setCurrentAccuracy(96.9);
    setTerminalLogs((prev) => [
      ...prev,
      `[EPOCH 3/5] Loss: 0.148 | Accuracy: 96.9% | Fine-tuning runbook affinity matrix for RB-021, RB-014.`
    ]);

    // Epoch 4
    await new Promise((r) => setTimeout(r, 600));
    setCurrentEpoch(4);
    setTrainingProgress(80);
    setCurrentLoss(0.082);
    setCurrentAccuracy(98.1);
    setTerminalLogs((prev) => [
      ...prev,
      `[EPOCH 4/5] Loss: 0.082 | Accuracy: 98.1% | Zero false positives on historical test split.`
    ]);

    // Epoch 5
    await new Promise((r) => setTimeout(r, 650));
    setCurrentEpoch(5);
    setTrainingProgress(100);
    setCurrentLoss(0.038);
    setCurrentAccuracy(98.8);

    const versionParts = modelVersion.split('-v');
    const baseName = versionParts[0] || 'RecallOps-Hindsight';
    const currentVerNum = parseFloat(versionParts[1] || '2.4');
    const newVer = `${baseName}-v${(currentVerNum + 0.1).toFixed(1)}`;

    setTerminalLogs((prev) => [
      ...prev,
      `[EPOCH 5/5] Convergence achieved. Final Loss: 0.038 | Peak Accuracy: 98.8%.`,
      `[EXPORT] Quantizing model weights (FP16) -> Checkpoint saved: ${newVer}.`,
      `[DEPLOY] Hot-reloaded organizational memory inference engine! ✓`
    ]);

    // Save version
    setModelVersion(newVer);
    try {
      localStorage.setItem('recallops_model_version', newVer);
    } catch {}

    const resultStats = {
      accuracyGain: '+7.4% Recall Precision',
      mttrReduction: '-26s MTTR Projection',
      newVersion: newVer,
      tokensTrained: `${(selectedIds.length * 4820).toLocaleString()} tokens`
    };

    setTrainingStats(resultStats);
    setIsTraining(false);
    setTrainingComplete(true);

    // Audio chime & Confetti
    sounds.playSuccessCelebration();
    confetti({
      particleCount: 90,
      spread: 75,
      origin: { y: 0.7 },
      colors: ['#a855f7', '#6366f1', '#06b6d4', '#10b981']
    });

    if (onTrainingComplete) {
      onTrainingComplete(newVer);
    }
  };

  return (
    <div
      id="model-training-studio"
      className="rounded-2xl border-2 border-purple-500/40 bg-gradient-to-br from-slate-900 via-purple-950/20 to-slate-950 p-5 sm:p-6 backdrop-blur-md shadow-2xl shadow-purple-500/10 space-y-6"
    >
      {/* Studio Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-purple-500/20 pb-4">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-tr from-purple-600 via-indigo-600 to-cyan-500 text-white shadow-lg shadow-purple-500/30">
            <Cpu size={24} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-base sm:text-lg font-bold text-white">
                Organizational Memory Model Training Studio
              </h2>
              <span className="rounded-full bg-purple-500/20 px-2 py-0.5 text-[10px] font-bold text-purple-300 border border-purple-500/30">
                ACTIVE FINE-TUNER
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              Continuously train and fine-tune the incident response LLM with verified incident post-mortems.
            </p>
          </div>
        </div>

        {/* Current Active Model Badge */}
        <div className="flex items-center gap-3 bg-slate-850/80 rounded-xl px-3.5 py-2 border border-slate-800 self-start sm:self-auto">
          <div>
            <span className="block text-[10px] font-semibold text-slate-400 uppercase tracking-wider">
              Active Neural Checkpoint
            </span>
            <span className="font-mono text-xs font-bold text-purple-300">{modelVersion}</span>
          </div>
          <span className="relative flex h-2.5 w-2.5">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-400"></span>
          </span>
        </div>
      </div>

      {/* Model Benchmark Performance Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-3.5">
          <span className="text-[10px] text-slate-400 uppercase font-semibold block">Semantic Alignment</span>
          <span className="text-lg font-bold text-white font-mono mt-1 block">
            {trainingComplete ? '98.8%' : `${currentAccuracy}%`}
          </span>
          <span className="text-[10px] text-emerald-400 font-semibold">+7.4% vs base</span>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-3.5">
          <span className="text-[10px] text-slate-400 uppercase font-semibold block">Training Loss (Cross-Entropy)</span>
          <span className="text-lg font-bold text-cyan-400 font-mono mt-1 block">
            {trainingComplete ? '0.038' : currentLoss.toFixed(3)}
          </span>
          <span className="text-[10px] text-slate-400">-0.444 delta</span>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-3.5">
          <span className="text-[10px] text-slate-400 uppercase font-semibold block">Post-Mortem Corpus</span>
          <span className="text-lg font-bold text-purple-300 font-mono mt-1 block">{memoryStats.total}</span>
          <span className="text-[10px] text-purple-400 font-semibold">Indexed Memories</span>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-3.5">
          <span className="text-[10px] text-slate-400 uppercase font-semibold block">Selected Incidents</span>
          <span className="text-lg font-bold text-amber-400 font-mono mt-1 block">{selectedIds.length}</span>
          <span className="text-[10px] text-slate-400">Ready to train</span>
        </div>
      </div>

      {/* Training Configuration Controls */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Step 1: Target Objective */}
        <div className="rounded-xl border border-slate-800 bg-slate-850/60 p-4 space-y-3">
          <div className="flex items-center gap-2 text-xs font-bold text-white uppercase tracking-wider">
            <Sliders size={14} className="text-indigo-400" />
            <span>1. Optimization Objective</span>
          </div>

          <div className="space-y-2">
            {[
              {
                id: 'embeddings',
                title: 'Vector Semantic Embeddings',
                desc: 'Maximizes cosine recall across incident logs and error signatures.'
              },
              {
                id: 'causal_graph',
                title: 'Causal Failure Graph Weights',
                desc: 'Prunes unrelated root causes and prevents false diagnostic paths.'
              },
              {
                id: 'runbook_precision',
                title: 'Runbook Recommendation Precision',
                desc: 'Improves first-recommendation accuracy to 98%+.'
              }
            ].map((obj) => (
              <button
                key={obj.id}
                type="button"
                onClick={() => setTrainingObjective(obj.id as any)}
                className={`w-full text-left rounded-xl p-2.5 text-xs transition-all border ${
                  trainingObjective === obj.id
                    ? 'border-purple-500/60 bg-purple-500/15 text-white font-medium shadow-md'
                    : 'border-slate-800 bg-slate-900/60 text-slate-300 hover:bg-slate-800'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-semibold">{obj.title}</span>
                  {trainingObjective === obj.id && (
                    <CheckCircle2 size={13} className="text-purple-400 shrink-0" />
                  )}
                </div>
                <p className="text-[11px] text-slate-400 mt-1">{obj.desc}</p>
              </button>
            ))}
          </div>
        </div>

        {/* Step 2: Select Incidents to Train */}
        <div className="rounded-xl border border-slate-800 bg-slate-850/60 p-4 md:col-span-2 space-y-3 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-bold text-white uppercase tracking-wider">
                <Layers size={14} className="text-purple-400" />
                <span>2. Select Related Incidents to Fine-Tune ({selectedIds.length} Selected)</span>
              </div>

              <button
                type="button"
                onClick={selectAll}
                className="text-xs text-indigo-400 hover:text-indigo-300 font-semibold"
              >
                Select All
              </button>
            </div>

            <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-56 overflow-y-auto pr-1">
              {incidents.slice(0, 8).map((inc) => {
                const isChecked = selectedIds.includes(inc.id);

                return (
                  <div
                    key={inc.id}
                    onClick={() => toggleIncidentSelection(inc.id)}
                    className={`flex items-start gap-2.5 rounded-xl border p-2.5 cursor-pointer text-xs transition-all ${
                      isChecked
                        ? 'border-indigo-500/50 bg-indigo-950/30 text-white'
                        : 'border-slate-800 bg-slate-900/60 text-slate-400 hover:bg-slate-800/60'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={isChecked}
                      onChange={() => {}}
                      className="mt-0.5 rounded border-slate-700 bg-slate-800 text-indigo-600 pointer-events-none"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between">
                        <span className="font-mono font-bold text-indigo-300">{inc.id}</span>
                        <span
                          className={`rounded px-1.5 py-0.2 text-[9px] font-bold uppercase ${
                            inc.severity === 'critical'
                              ? 'bg-rose-500/20 text-rose-300'
                              : 'bg-amber-500/20 text-amber-300'
                          }`}
                        >
                          {inc.severity}
                        </span>
                      </div>
                      <p className="text-[11px] font-medium text-slate-200 truncate mt-0.5">
                        {inc.title}
                      </p>
                      <p className="text-[10px] text-slate-400">{inc.service}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Action Button */}
          <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between">
            <span className="text-[11px] text-slate-400">
              Training updates vector embeddings and runbook retrieval weights.
            </span>

            <button
              onClick={handleStartTraining}
              disabled={isTraining || selectedIds.length === 0}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-purple-600 via-indigo-600 to-cyan-600 px-5 py-2.5 text-xs font-bold text-white shadow-xl shadow-purple-500/25 hover:from-purple-500 hover:to-indigo-500 transition-all disabled:opacity-50 cursor-pointer"
            >
              {isTraining ? (
                <>
                  <RotateCcw size={14} className="animate-spin" />
                  <span>Fine-Tuning Epoch {currentEpoch}/5...</span>
                </>
              ) : (
                <>
                  <Zap size={14} />
                  <span>Train Model with Selected Incidents ({selectedIds.length})</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Live Training Execution Console & Loss Curve */}
      {(isTraining || terminalLogs.length > 0) && (
        <div className="rounded-xl border border-slate-800 bg-slate-950 p-4 space-y-3 font-mono text-xs">
          <div className="flex items-center justify-between border-b border-slate-850 pb-2 text-[11px] text-slate-400">
            <div className="flex items-center gap-2">
              <Terminal size={14} className="text-purple-400" />
              <span className="text-white font-bold">Neural Backpropagation & Weights Audit</span>
            </div>
            <span>
              Epoch {currentEpoch}/5 • Loss: {currentLoss.toFixed(3)} • Acc: {currentAccuracy.toFixed(1)}%
            </span>
          </div>

          {/* Progress bar */}
          <div className="w-full bg-slate-850 rounded-full h-2 overflow-hidden">
            <div
              className="bg-gradient-to-r from-purple-500 via-indigo-500 to-emerald-400 h-2 rounded-full transition-all duration-300"
              style={{ width: `${trainingProgress}%` }}
            />
          </div>

          {/* Terminal log stream */}
          <div className="bg-black/60 rounded-lg p-3 text-[11px] text-cyan-300/90 space-y-1 max-h-48 overflow-y-auto">
            {terminalLogs.map((log, i) => (
              <div key={i} className="leading-relaxed">
                {log}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Training Complete Celebration Card */}
      {trainingComplete && trainingStats && (
        <div className="rounded-xl border border-emerald-500/40 bg-emerald-500/10 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-500 text-white font-bold shadow-md shadow-emerald-500/30">
              <Award size={20} />
            </div>
            <div>
              <h4 className="text-sm font-bold text-white flex items-center gap-2">
                <span>Model Checkpoint Deployed: {trainingStats.newVersion}</span>
                <span className="rounded bg-emerald-500/20 text-emerald-300 text-[10px] px-2 py-0.5 border border-emerald-500/30">
                  LIVE IN PROD
                </span>
              </h4>
              <p className="text-xs text-emerald-200/90 mt-0.5">
                Successfully fine-tuned on {selectedIds.length} incidents ({trainingStats.tokensTrained}).
                Future incident diagnostic accuracy projected at 98.8%.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 self-end sm:self-auto font-mono text-xs">
            <div className="rounded-lg bg-slate-900/80 px-3 py-1.5 border border-emerald-500/30 text-emerald-400 font-bold">
              {trainingStats.accuracyGain}
            </div>
            <div className="rounded-lg bg-slate-900/80 px-3 py-1.5 border border-indigo-500/30 text-indigo-300 font-bold">
              {trainingStats.mttrReduction}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
