import React, { useState } from 'react';
import {
  BrainCircuit,
  Sparkles,
  Send,
  Zap,
  MessageSquare,
  Bot,
  User,
  ArrowRight,
  CheckCircle2,
  ExternalLink,
  Cpu,
  Layers,
  ChevronDown,
  ChevronUp
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { sounds } from '../../utils/sound';

interface Message {
  id: string;
  sender: 'user' | 'ai';
  text: string;
  timestamp: string;
  citedIncidents?: { id: string; title: string; similarity: number }[];
  suggestedAction?: {
    label: string;
    actionType: 'train_model' | 'view_runbook' | 'view_memory';
    targetId?: string;
  };
}

interface AIAssistancePanelProps {
  onSelectIncidentsForTraining?: (incidentIds: string[]) => void;
}

export const AIAssistancePanel: React.FC<AIAssistancePanelProps> = ({
  onSelectIncidentsForTraining
}) => {
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [isThinking, setIsThinking] = useState(false);
  const [isExpanded, setIsExpanded] = useState(true);

  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'msg-init',
      sender: 'ai',
      text: "Hello Arjun. I am your Organizational Memory Copilot. I continuously analyze incident patterns, root causes, and post-mortems across all 1,284 memories in your knowledge bank. How can I assist your incident learning operations today?",
      timestamp: 'Just now',
      citedIncidents: [
        { id: 'INC-1042', title: 'Payment API Latency Spike', similarity: 94 },
        { id: 'INC-0871', title: 'DB Pool Starvation Post-Mortem', similarity: 94 }
      ],
      suggestedAction: {
        label: 'Train Model with Recent Payment Incidents',
        actionType: 'train_model'
      }
    }
  ]);

  const promptSuggestions = [
    'What are the primary recurring failure modes in Payment API?',
    'Synthesize a preventive checklist based on approved learnings',
    'How should HikariCP connection pool limits be calibrated under flash surges?',
    'Which recent incidents are prime candidates for model fine-tuning?'
  ];

  const handleSend = (textToSend?: string) => {
    const promptText = textToSend || query;
    if (!promptText.trim() || isThinking) return;

    const userMsg: Message = {
      id: 'msg-' + Date.now(),
      sender: 'user',
      text: promptText,
      timestamp: 'Just now'
    };

    setMessages((prev) => [...prev, userMsg]);
    setQuery('');
    setIsThinking(true);

    setTimeout(() => {
      let aiResponseText = '';
      let cited: Message['citedIncidents'] = [];
      let action: Message['suggestedAction'] = undefined;

      const lower = promptText.toLowerCase();

      if (lower.includes('payment') || lower.includes('pool') || lower.includes('hikaricp')) {
        aiResponseText =
          "Based on cross-referencing INC-1042, INC-1032, and INC-0871 in Organizational Memory, 88% of Payment API latency spikes originate from HikariCP database connection pool starvation rather than database CPU bottlenecks. Approved Learning LRN-501 proves that elevating pool capacity before pod restarts reduced recurrence by 84%. I recommend feeding these 3 incidents into the fine-tuning trainer below to reinforce this causal pattern.";
        cited = [
          { id: 'INC-1042', title: 'Payment API Latency Spike & Worker Starvation', similarity: 94 },
          { id: 'INC-1032', title: 'Payment API Pool Starvation & Worker Timeout', similarity: 91 },
          { id: 'INC-0871', title: 'DB Connection Pool Exhaustion Post-Mortem', similarity: 94 }
        ];
        action = {
          label: 'Train Model with INC-1042, INC-1032 & INC-0871',
          actionType: 'train_model'
        };
      } else if (lower.includes('checklist') || lower.includes('preventive')) {
        aiResponseText =
          "I have synthesized a 4-point preventive checklist based on recent approved learnings: 1) Enforce strict connection pool alarms at 75% saturation (LRN-501). 2) Mandate non-zero TTL on all Redis caching keys (LRN-504). 3) Maintain 48-hour dual-signing overlap for OAuth JWKS rotations (LRN-502). 4) Sort SKU reservation locks alphabetically to eliminate deadlock cycles (LRN-508).";
        cited = [
          { id: 'INC-1038', title: 'PostgreSQL Read-Replica Lag', similarity: 88 },
          { id: 'INC-1035', title: 'Redis Memory Eviction Exceeded', similarity: 95 }
        ];
      } else if (lower.includes('train') || lower.includes('candidates') || lower.includes('fine-tune')) {
        aiResponseText =
          "The top candidates for model fine-tuning are INC-1042, INC-1039, and INC-1035. Training on these 3 incidents will calibrate the vector embedding space for connection starvation and OAuth key rotation anomalies, projected to reduce first-response MTTR by 24%.";
        cited = [
          { id: 'INC-1042', title: 'Payment API Latency Spike', similarity: 94 },
          { id: 'INC-1039', title: 'OAuth JWKS Token Signing Key Validation', similarity: 96 }
        ];
        action = {
          label: 'Preload Candidates into Model Trainer',
          actionType: 'train_model'
        };
      } else {
        aiResponseText =
          `I analyzed your query across all 1,284 organizational memories. The system has correlated your request with historical post-mortems in the Database, Payment API, and Authentication domains. The continuous learning pipeline has validated 1,102 verified resolutions that match these criteria.`;
        cited = [
          { id: 'INC-1042', title: 'Payment API Latency Spike', similarity: 94 },
          { id: 'INC-0995', title: 'Global Auth Outage JWKS Mismatch', similarity: 97 }
        ];
      }

      sounds.playAiMatchChime();
      setMessages((prev) => [
        ...prev,
        {
          id: 'msg-ai-' + Date.now(),
          sender: 'ai',
          text: aiResponseText,
          timestamp: 'Just now',
          citedIncidents: cited,
          suggestedAction: action
        }
      ]);
      setIsThinking(false);
    }, 750);
  };

  const handleActionClick = (action: NonNullable<Message['suggestedAction']>) => {
    if (action.actionType === 'train_model') {
      if (onSelectIncidentsForTraining) {
        onSelectIncidentsForTraining(['INC-1042', 'INC-1032', 'INC-0871', 'INC-1039']);
      }
      const el = document.getElementById('model-training-studio');
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' });
      }
    }
  };

  return (
    <div className="rounded-2xl border border-indigo-500/30 bg-gradient-to-br from-slate-900 via-indigo-950/20 to-slate-900/80 backdrop-blur-md overflow-hidden shadow-xl shadow-indigo-500/5">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-indigo-500/20 p-4 sm:p-5 bg-slate-900/60">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-tr from-indigo-600 via-purple-600 to-cyan-500 text-white shadow-md shadow-indigo-500/30">
            <BrainCircuit size={22} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-base font-bold text-white">AI Assistance & Memory Copilot</h3>
              <span className="flex items-center gap-1 rounded-full bg-cyan-500/10 px-2 py-0.5 text-[10px] font-bold text-cyan-300 border border-cyan-500/20">
                <Sparkles size={11} className="text-cyan-400" />
                <span>GROUNDED IN 1,284 MEMORIES</span>
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              Query organizational hindsight, extract cross-incident patterns, and guide model retraining.
            </p>
          </div>
        </div>

        <button
          onClick={() => setIsExpanded(!isExpanded)}
          className="rounded-lg border border-slate-800 bg-slate-850 p-2 text-slate-400 hover:text-white hover:border-slate-700 transition-colors"
        >
          {isExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
        </button>
      </div>

      {isExpanded && (
        <div className="p-4 sm:p-6 space-y-4">
          {/* Prompt Suggestions */}
          <div>
            <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-2">
              Suggested Investigative Inquiries
            </p>
            <div className="flex flex-wrap gap-2">
              {promptSuggestions.map((sug, i) => (
                <button
                  key={i}
                  onClick={() => handleSend(sug)}
                  disabled={isThinking}
                  className="rounded-lg border border-slate-800 bg-slate-850/80 px-3 py-1.5 text-xs text-slate-300 hover:border-indigo-500/40 hover:text-indigo-200 hover:bg-indigo-950/20 transition-all text-left"
                >
                  &ldquo;{sug}&rdquo;
                </button>
              ))}
            </div>
          </div>

          {/* Conversation Stream */}
          <div className="rounded-xl border border-slate-800/80 bg-slate-950/60 p-4 max-h-96 overflow-y-auto space-y-4">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex gap-3 text-xs ${
                  msg.sender === 'user' ? 'justify-end' : 'justify-start'
                }`}
              >
                {msg.sender === 'ai' && (
                  <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-gradient-to-tr from-indigo-600 to-purple-600 text-white font-bold">
                    <Bot size={15} />
                  </div>
                )}

                <div
                  className={`max-w-2xl rounded-2xl p-4 space-y-2.5 ${
                    msg.sender === 'user'
                      ? 'bg-indigo-600 text-white rounded-tr-none'
                      : 'border border-slate-800 bg-slate-900/90 text-slate-200 rounded-tl-none shadow-md'
                  }`}
                >
                  <p className="leading-relaxed">{msg.text}</p>

                  {/* Cited Incidents in AI Response */}
                  {msg.citedIncidents && msg.citedIncidents.length > 0 && (
                    <div className="border-t border-slate-800/80 pt-2.5 mt-2">
                      <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block mb-1.5">
                        Correlated Organizational Incident References:
                      </span>
                      <div className="flex flex-wrap gap-2">
                        {msg.citedIncidents.map((ci) => (
                          <button
                            key={ci.id}
                            onClick={() => navigate(`/incidents/${ci.id}`)}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-indigo-500/30 bg-indigo-500/10 px-2.5 py-1 text-[11px] font-medium text-indigo-300 hover:bg-indigo-500/20 transition-colors"
                          >
                            <span className="font-mono font-bold text-white">{ci.id}</span>
                            <span>({ci.similarity}% match)</span>
                            <ExternalLink size={10} />
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Contextual Action Button */}
                  {msg.suggestedAction && (
                    <div className="pt-1">
                      <button
                        onClick={() => handleActionClick(msg.suggestedAction!)}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-purple-600 to-indigo-600 px-3 py-1.5 text-xs font-semibold text-white shadow-sm hover:from-purple-500 hover:to-indigo-500 transition-all"
                      >
                        <Zap size={13} />
                        <span>{msg.suggestedAction.label}</span>
                        <ArrowRight size={13} />
                      </button>
                    </div>
                  )}
                </div>

                {msg.sender === 'user' && (
                  <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-slate-800 text-slate-300 font-bold border border-slate-700">
                    <User size={15} />
                  </div>
                )}
              </div>
            ))}

            {isThinking && (
              <div className="flex items-center gap-3 text-xs text-indigo-400">
                <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-indigo-600/20 text-indigo-400 animate-pulse border border-indigo-500/30">
                  <Bot size={15} />
                </div>
                <div className="rounded-xl border border-slate-800 bg-slate-900/90 px-4 py-2.5 flex items-center gap-2">
                  <span className="h-1.5 w-1.5 rounded-full bg-indigo-400 animate-ping" />
                  <span>Synthesizing organizational hindsight & failure vectors...</span>
                </div>
              </div>
            )}
          </div>

          {/* Input Box */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
            className="flex items-center gap-2"
          >
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              disabled={isThinking}
              placeholder="Ask AI Copilot about incident patterns, root causes, or model training recommendations..."
              className="flex-1 rounded-xl border border-slate-800 bg-slate-950 px-4 py-2.5 text-xs text-white placeholder-slate-400 focus:border-indigo-500 focus:outline-none"
            />
            <button
              type="submit"
              disabled={!query.trim() || isThinking}
              className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 px-4 py-2.5 text-xs font-bold text-white shadow-md shadow-indigo-600/20 hover:from-indigo-500 hover:to-purple-500 transition-all disabled:opacity-50 cursor-pointer"
            >
              <Send size={14} />
              <span>Ask Copilot</span>
            </button>
          </form>
        </div>
      )}
    </div>
  );
};
