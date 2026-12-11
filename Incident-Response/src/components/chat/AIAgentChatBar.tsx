import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  BrainCircuit,
  Bot,
  User,
  Send,
  X,
  Minimize2,
  Maximize2,
  Sparkles,
  Zap,
  CheckCircle2,
  Copy,
  Check,
  Terminal,
  BookOpen,
  ArrowRight,
  Cpu,
  Layers,
  RotateCcw,
  ExternalLink,
  ChevronDown
} from 'lucide-react';
import { useAIAgent, ChatMessage } from '../../context/AIAgentContext';
import { useIncidents } from '../../context/IncidentContext';

export const AIAgentChatBar: React.FC = () => {
  const {
    isChatOpen,
    closeChat,
    toggleChat,
    messages,
    sendMessage,
    activeContextIncident,
    setActiveContextIncidentId,
    clearMessages,
    isGenerating
  } = useAIAgent();

  const { incidents, updateIncidentStatus } = useIncidents();
  const navigate = useNavigate();

  const [inputQuery, setInputQuery] = useState('');
  const [copiedCmd, setCopiedCmd] = useState<string | null>(null);
  const [appliedSolutionId, setAppliedSolutionId] = useState<string | null>(null);
  const [isMaximized, setIsMaximized] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isChatOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isChatOpen]);

  const handleSend = (textToSend?: string) => {
    const text = textToSend || inputQuery;
    if (!text.trim() || isGenerating) return;
    sendMessage(text);
    setInputQuery('');
  };

  const handleCopyCommand = (cmd: string) => {
    navigator.clipboard.writeText(cmd);
    setCopiedCmd(cmd);
    setTimeout(() => setCopiedCmd(null), 2000);
  };

  const handleApplySolution = (solutionTitle: string) => {
    setAppliedSolutionId(solutionTitle);
    if (activeContextIncident) {
      updateIncidentStatus(activeContextIncident.id, 'mitigating');
    }
    setTimeout(() => {
      setAppliedSolutionId(null);
    }, 3000);
  };

  const handleTrainModelClick = () => {
    closeChat();
    navigate('/learning');
    setTimeout(() => {
      const el = document.getElementById('model-training-studio');
      if (el) el.scrollIntoView({ behavior: 'smooth' });
    }, 300);
  };

  const quickPrompts = [
    'How do I fix incident INC-1042?',
    'What is the root cause of connection pool timeout?',
    'Show me the solution commands for Redis OOM',
    'Train model with this incident resolution'
  ];

  return (
    <>
      {/* Floating AI Agent Trigger Button (Available on all screens) */}
      {!isChatOpen && (
        <button
          onClick={toggleChat}
          className="fixed bottom-6 right-6 z-40 flex items-center gap-2.5 rounded-2xl bg-gradient-to-tr from-indigo-600 via-purple-600 to-cyan-500 p-3.5 sm:px-4 sm:py-3 text-white shadow-2xl shadow-indigo-500/40 hover:scale-105 transition-all cursor-pointer group"
          title="Open AI Incident Agent Copilot"
        >
          <div className="relative flex items-center justify-center">
            <BrainCircuit size={22} className="animate-pulse" />
            <span className="absolute -top-1 -right-1 flex h-2.5 w-2.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-cyan-400"></span>
            </span>
          </div>
          <div className="hidden sm:block text-left">
            <div className="flex items-center gap-1.5">
              <span className="text-xs font-bold tracking-tight">AI Incident Copilot</span>
              <span className="rounded bg-white/20 px-1 py-0.2 text-[9px] font-bold">SOLUTIONS</span>
            </div>
            <p className="text-[10px] text-indigo-100/90 leading-tight">Ask queries & get fixes</p>
          </div>
        </button>
      )}

      {/* AI Agent Chat Bar / Slide-in Drawer */}
      {isChatOpen && (
        <div
          className={`fixed bottom-0 right-0 z-50 flex flex-col border-l border-t sm:border-t-0 border-indigo-500/40 bg-[#0B0F19]/95 backdrop-blur-xl shadow-2xl transition-all duration-300 ${
            isMaximized
              ? 'inset-0 sm:inset-y-0 sm:right-0 sm:left-auto sm:w-[700px]'
              : 'w-full sm:w-[480px] h-[88vh] sm:h-[680px] sm:bottom-4 sm:right-4 sm:rounded-2xl border'
          }`}
        >
          {/* Header */}
          <div className="flex items-center justify-between border-b border-indigo-500/20 px-4 py-3.5 bg-slate-900/80 sm:rounded-t-2xl">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-tr from-indigo-600 to-purple-600 text-white shadow-md shadow-indigo-500/30">
                <Bot size={18} />
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <h3 className="text-sm font-bold text-white">RecallOps AI Agent</h3>
                  <span className="rounded-full bg-emerald-500/20 px-2 py-0.2 text-[9px] font-bold text-emerald-400 border border-emerald-500/30">
                    ONLINE
                  </span>
                </div>
                <p className="text-[10px] text-slate-400">Incident Memory & Automated Remediation</p>
              </div>
            </div>

            <div className="flex items-center gap-1">
              <button
                onClick={() => setIsMaximized(!isMaximized)}
                className="hidden sm:inline-flex rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
                title={isMaximized ? 'Restore size' : 'Expand window'}
              >
                {isMaximized ? <Minimize2 size={15} /> : <Maximize2 size={15} />}
              </button>
              <button
                onClick={closeChat}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
                title="Close chat"
              >
                <X size={17} />
              </button>
            </div>
          </div>

          {/* Active Context Selector Sub-bar */}
          <div className="flex items-center justify-between border-b border-slate-800 px-4 py-2 bg-slate-950/60 text-xs">
            <div className="flex items-center gap-2">
              <span className="text-[11px] text-slate-400">Incident Context:</span>
              <select
                value={activeContextIncident?.id || ''}
                onChange={(e) => setActiveContextIncidentId(e.target.value || null)}
                className="rounded-lg border border-slate-800 bg-slate-900 px-2 py-1 text-[11px] font-semibold text-indigo-300 focus:border-indigo-500 focus:outline-none"
              >
                {incidents.slice(0, 6).map((inc) => (
                  <option key={inc.id} value={inc.id}>
                    {inc.id}: {inc.title.slice(0, 28)}...
                  </option>
                ))}
              </select>
            </div>

            <button
              onClick={clearMessages}
              className="text-[10px] text-slate-400 hover:text-slate-200 transition-colors"
            >
              Clear Chat
            </button>
          </div>

          {/* Message Stream */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex gap-3 text-xs ${
                  msg.sender === 'user' ? 'justify-end' : 'justify-start'
                }`}
              >
                {msg.sender === 'agent' && (
                  <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-gradient-to-tr from-indigo-600 to-purple-600 text-white font-bold">
                    <Bot size={14} />
                  </div>
                )}

                <div
                  className={`max-w-[88%] rounded-2xl p-3.5 space-y-3 ${
                    msg.sender === 'user'
                      ? 'bg-indigo-600 text-white rounded-tr-none'
                      : 'border border-slate-800 bg-slate-900/90 text-slate-200 rounded-tl-none shadow-lg'
                  }`}
                >
                  <p className="leading-relaxed">{msg.text}</p>

                  {/* RECOMMENDED SOLUTION CARD (Preferred solutions) */}
                  {msg.solution && (
                    <div className="rounded-xl border border-indigo-500/40 bg-gradient-to-br from-indigo-950/40 to-slate-950 p-3.5 space-y-2.5 shadow-md">
                      <div className="flex items-center justify-between gap-2 border-b border-indigo-500/20 pb-2">
                        <div className="flex items-center gap-1.5">
                          <Zap size={14} className="text-amber-400" />
                          <h4 className="text-xs font-bold text-white">{msg.solution.title}</h4>
                        </div>
                        <span className="rounded-full bg-emerald-500/20 px-2 py-0.2 text-[10px] font-bold text-emerald-300 border border-emerald-500/30">
                          {msg.solution.confidence}% MATCH
                        </span>
                      </div>

                      <p className="text-[11px] text-slate-300 leading-relaxed font-medium">
                        {msg.solution.summary}
                      </p>

                      {/* Step by step checklist */}
                      <div className="space-y-1.5">
                        <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block">
                          Step-by-Step Remediation Plan:
                        </span>
                        {msg.solution.steps.map((st, i) => (
                          <div key={i} className="flex items-start gap-2 text-[11px] text-slate-300">
                            <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-indigo-500/30 text-indigo-300 text-[9px] font-bold mt-0.5">
                              {i + 1}
                            </span>
                            <span>{st}</span>
                          </div>
                        ))}
                      </div>

                      {/* Copyable CLI Commands */}
                      {msg.solution.commands && msg.solution.commands.length > 0 && (
                        <div className="space-y-1.5 pt-1">
                          <span className="text-[10px] font-semibold text-cyan-400 uppercase tracking-wider block">
                            Executable CLI Commands:
                          </span>
                          {msg.solution.commands.map((cmd, i) => (
                            <div
                              key={i}
                              className="flex items-center justify-between gap-2 rounded-lg bg-black/80 px-2.5 py-1.5 font-mono text-[10px] text-cyan-300 border border-slate-800"
                            >
                              <span className="truncate">{cmd}</span>
                              <button
                                onClick={() => handleCopyCommand(cmd)}
                                className="rounded p-1 text-slate-400 hover:text-white shrink-0"
                                title="Copy command"
                              >
                                {copiedCmd === cmd ? (
                                  <Check size={12} className="text-emerald-400" />
                                ) : (
                                  <Copy size={12} />
                                )}
                              </button>
                            </div>
                          ))}
                        </div>
                      )}

                      {/* Action buttons inside solution card */}
                      <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-indigo-500/20">
                        <button
                          onClick={() => handleApplySolution(msg.solution!.title)}
                          disabled={appliedSolutionId === msg.solution.title}
                          className="flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-[11px] font-bold text-white hover:bg-indigo-500 transition-colors shadow-sm cursor-pointer"
                        >
                          {appliedSolutionId === msg.solution.title ? (
                            <>
                              <CheckCircle2 size={12} className="text-emerald-300" />
                              <span>Applied ✓</span>
                            </>
                          ) : (
                            <>
                              <Zap size={12} />
                              <span>Apply Solution</span>
                            </>
                          )}
                        </button>

                        {msg.solution.runbookId && (
                          <button
                            onClick={() => {
                              closeChat();
                              navigate(`/runbooks/${msg.solution!.runbookId}`);
                            }}
                            className="flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-800 px-2.5 py-1.5 text-[11px] font-medium text-slate-300 hover:bg-slate-750 transition-colors cursor-pointer"
                          >
                            <BookOpen size={12} />
                            <span>Runbook {msg.solution.runbookId}</span>
                          </button>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Cited Similar Incidents */}
                  {msg.similarIncidents && msg.similarIncidents.length > 0 && (
                    <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-2.5 space-y-1.5 text-[11px]">
                      <span className="font-semibold text-purple-400 text-[10px] uppercase tracking-wider block">
                        Similar Historical Incidents:
                      </span>
                      {msg.similarIncidents.map((sim) => (
                        <div key={sim.id} className="flex items-center justify-between gap-2">
                          <button
                            onClick={() => {
                              closeChat();
                              navigate(`/incidents/${sim.id}`);
                            }}
                            className="font-mono text-indigo-400 hover:underline font-semibold"
                          >
                            {sim.id}
                          </button>
                          <span className="text-slate-400 truncate max-w-[200px]">{sim.title}</span>
                          <span className="text-emerald-400 font-bold font-mono">{sim.similarity}%</span>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Train Model CTA button */}
                  {msg.canTrainModel && (
                    <div className="pt-1">
                      <button
                        onClick={handleTrainModelClick}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-purple-500/40 bg-purple-500/10 px-3 py-1.5 text-[11px] font-bold text-purple-300 hover:bg-purple-500/20 transition-all cursor-pointer"
                      >
                        <Cpu size={13} className="text-purple-400" />
                        <span>Train Model with this Incident Resolution</span>
                        <ArrowRight size={12} />
                      </button>
                    </div>
                  )}
                </div>

                {msg.sender === 'user' && (
                  <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-indigo-500 text-white font-bold">
                    <User size={14} />
                  </div>
                )}
              </div>
            ))}

            {isGenerating && (
              <div className="flex items-center gap-2.5 text-xs text-indigo-400">
                <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-indigo-600/20 text-indigo-400 animate-pulse border border-indigo-500/30">
                  <Bot size={14} />
                </div>
                <div className="rounded-xl border border-slate-800 bg-slate-900/90 px-3.5 py-2 flex items-center gap-2">
                  <span className="h-1.5 w-1.5 rounded-full bg-indigo-400 animate-ping" />
                  <span>AI Agent searching organizational memory for optimal solution...</span>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Quick Prompts */}
          <div className="px-4 py-2 border-t border-slate-800/80 bg-slate-950/40">
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
              {quickPrompts.map((p, i) => (
                <button
                  key={i}
                  onClick={() => handleSend(p)}
                  disabled={isGenerating}
                  className="whitespace-nowrap rounded-lg border border-slate-800 bg-slate-900 px-2.5 py-1 text-[10px] text-slate-300 hover:border-indigo-500/40 hover:text-indigo-200 transition-colors"
                >
                  {p}
                </button>
              ))}
            </div>
          </div>

          {/* Input Box */}
          <div className="p-3.5 border-t border-indigo-500/20 bg-slate-900/90 sm:rounded-b-2xl">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSend();
              }}
              className="flex items-center gap-2"
            >
              <input
                type="text"
                value={inputQuery}
                onChange={(e) => setInputQuery(e.target.value)}
                disabled={isGenerating}
                placeholder="Ask AI Agent for solutions, runbooks, or root cause queries..."
                className="flex-1 rounded-xl border border-slate-800 bg-slate-950 px-3.5 py-2.5 text-xs text-white placeholder-slate-400 focus:border-indigo-500 focus:outline-none"
              />
              <button
                type="submit"
                disabled={!inputQuery.trim() || isGenerating}
                className="inline-flex items-center justify-center rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 px-4 py-2.5 text-xs font-bold text-white shadow-md hover:from-indigo-500 hover:to-purple-500 transition-all disabled:opacity-50 cursor-pointer"
              >
                <Send size={14} />
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
};
