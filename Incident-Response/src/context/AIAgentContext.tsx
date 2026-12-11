import React, { createContext, useContext, useState, useEffect } from 'react';
import { sounds } from '../utils/sound';
import { mockIncidentService } from '../services/mockIncidentService';
import { mockRunbookService } from '../services/mockRunbookService';
import { mockMemoryService } from '../services/mockMemoryService';
import { Incident } from '../types';

export interface ChatMessage {
  id: string;
  sender: 'user' | 'agent';
  timestamp: string;
  text: string;
  incidentId?: string;
  diagnosis?: string;
  solution?: {
    title: string;
    summary: string;
    confidence: number;
    steps: string[];
    commands?: string[];
    runbookId?: string;
    runbookTitle?: string;
  };
  similarIncidents?: {
    id: string;
    title: string;
    similarity: number;
    resolution: string;
  }[];
  canTrainModel?: boolean;
}

interface AIAgentContextType {
  isChatOpen: boolean;
  openChat: (initialQuery?: string, contextIncidentId?: string) => void;
  closeChat: () => void;
  toggleChat: () => void;
  messages: ChatMessage[];
  sendMessage: (query: string) => void;
  activeContextIncident: Incident | null;
  setActiveContextIncidentId: (id: string | null) => void;
  clearMessages: () => void;
  isGenerating: boolean;
  currentModelVersion: string;
}

const AIAgentContext = createContext<AIAgentContextType | undefined>(undefined);

export const AIAgentProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [activeContextId, setActiveContextId] = useState<string | null>('INC-1042');
  const [currentModelVersion, setCurrentModelVersion] = useState<string>(() => {
    return localStorage.getItem('recallops_model_version') || 'RecallOps-Hindsight-v2.4';
  });

  useEffect(() => {
    const handleStorage = () => {
      const v = localStorage.getItem('recallops_model_version');
      if (v) setCurrentModelVersion(v);
    };
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'agent-welcome',
      sender: 'agent',
      timestamp: 'Just now',
      text: "Hello! I am RecallOps AI Agent, your automated Incident Response & Organizational Memory Copilot. Ask me any query about an active incident, and I will analyze the symptoms, recall past resolutions, and recommend the best actionable solution.",
      solution: {
        title: 'Instant Incident Triage & Solutions Ready',
        summary: 'Active context set to INC-1042 (Payment API Latency Spike). Ask for solutions, rollback steps, or runbooks.',
        confidence: 96,
        steps: [
          'Ask for specific solution for any active incident',
          'Get copy-paste remediation commands and runbooks',
          'Train the AI model with verified incident learnings'
        ],
        runbookId: 'RB-021',
        runbookTitle: 'Database Connection Pool Recovery & Worker Scale'
      }
    }
  ]);

  const activeContextIncident = activeContextId
    ? mockIncidentService.getIncidentById(activeContextId) || null
    : null;

  const openChat = (initialQuery?: string, contextIncidentId?: string) => {
    if (contextIncidentId) {
      setActiveContextId(contextIncidentId);
    }
    setIsChatOpen(true);
    if (initialQuery) {
      sendMessage(initialQuery);
    }
  };

  const closeChat = () => setIsChatOpen(false);
  const toggleChat = () => setIsChatOpen((prev) => !prev);
  const clearMessages = () => setMessages([]);

  const sendMessage = (query: string) => {
    if (!query.trim() || isGenerating) return;

    const userMsg: ChatMessage = {
      id: 'user-' + Date.now(),
      sender: 'user',
      timestamp: 'Just now',
      text: query,
      incidentId: activeContextId || undefined
    };

    setMessages((prev) => [...prev, userMsg]);
    setIsGenerating(true);

    setTimeout(() => {
      const q = query.toLowerCase();
      let responseText = '';
      let solutionObj: ChatMessage['solution'] = undefined;
      let similarList: ChatMessage['similarIncidents'] = undefined;
      let canTrain = false;

      // Check context or query intent
      if (q.includes('solution') || q.includes('fix') || q.includes('resolve') || q.includes('inc-1042') || q.includes('payment') || q.includes('latency') || q.includes('hikaricp')) {
        responseText =
          "I have analyzed incident INC-1042 (Payment API Latency Spike & Worker Starvation). By comparing failure traces against 1,284 organizational memories, I identified that this is caused by database connection pool starvation under flash checkout load. Here is the verified solution preferred by Organizational Memory:";

        solutionObj = {
          title: 'Dynamic Pool Elevation & Rolling Worker Restart',
          summary: 'Increase DB_POOL_MAX_SIZE from 50 to 100 in payment-config ConfigMap, then trigger zero-downtime rolling restart of payment pods.',
          confidence: 94,
          steps: [
            'Inspect HikariCP active vs idle connections: verify 50/50 saturation.',
            'Apply ConfigMap patch to elevate max pool size to 100.',
            'Trigger zero-downtime rolling restart of deployment/payment-api.',
            'Monitor p99 latency until response time drops below 120ms.'
          ],
          commands: [
            'kubectl patch configmap payment-config -p \'{"data":{"DB_POOL_MAX_SIZE":"100"}}\'',
            'kubectl rollout restart deployment/payment-api -n production',
            'watch -n 3 "curl -s http://internal-metrics.ops/payment-api/pool-health"'
          ],
          runbookId: 'RB-021',
          runbookTitle: 'Database Connection Pool Recovery & Worker Scale'
        };

        similarList = [
          {
            id: 'INC-0871',
            title: 'Payment API Latency Spike - DB Pool Starvation',
            similarity: 94,
            resolution: 'Increased connection pool capacity to 100 and restarted workers.'
          },
          {
            id: 'INC-0612',
            title: 'Checkout Worker Starvation Under DB Locks',
            similarity: 88,
            resolution: 'Killed lock queries and tuned transaction timeouts.'
          }
        ];
        canTrain = true;
      } else if (q.includes('auth') || q.includes('token') || q.includes('jwks') || q.includes('inc-1039') || q.includes('401')) {
        responseText =
          "For Authentication incident INC-1039 (JWKS Token Signing Key Validation Failures), the root cause is stale cached JWKS public keys in Redis following automated AWS KMS key rotation. Here is the solution:";

        solutionObj = {
          title: 'Flush Stale JWKS Redis Cache & Evict Edge Proxies',
          summary: 'Evict stale Redis JWKS cache entries and verify that edge proxy clusters pull the newly rotated KMS signature verification certificate.',
          confidence: 98,
          steps: [
            'Verify current active KMS Key ID: curl auth.recallops.ai/.well-known/jwks.json',
            'Flush stale Redis cache: redis-cli -h auth-cache.internal DEL jwks_cache_keys_v2',
            'Run synthetic bearer token authorization test to confirm HTTP 200.'
          ],
          commands: [
            'redis-cli -h auth-cache.internal DEL jwks_cache_keys_v2',
            'curl -H "Authorization: Bearer $TEST_TOKEN" https://api.recallops.ai/v1/user/me'
          ],
          runbookId: 'RB-014',
          runbookTitle: 'OAuth JWKS Token Signing Key Invalidation'
        };

        similarList = [
          {
            id: 'INC-0995',
            title: 'Global Auth Outage JWKS Mismatch',
            similarity: 98,
            resolution: 'Flushed Redis JWKS cache and allowed 48hr rotation grace period.'
          }
        ];
        canTrain = true;
      } else if (q.includes('redis') || q.includes('oom') || q.includes('inc-1035') || q.includes('memory eviction')) {
        responseText =
          "For Redis incident INC-1035 (Memory Eviction Threshold Exceeded at 96%), the memory spike is caused by un-expired user session caches without configured TTL. Here is the preferred mitigation:";

        solutionObj = {
          title: 'Switch Eviction Policy to allkeys-lru & Async SCAN Prune',
          summary: 'Dynamically switch maxmemory-policy to volatile-lru/allkeys-lru and asynchronously unlink abandoned session blobs.',
          confidence: 95,
          steps: [
            'Change eviction policy: CONFIG SET maxmemory-policy allkeys-lru',
            'Run asynchronous UNLINK for unexpired temporary sessions',
            'Enforce mandatory TTL in Redis SDK wrapper'
          ],
          commands: [
            'redis-cli -h cache.internal CONFIG SET maxmemory-policy allkeys-lru',
            'redis-cli -h cache.internal --scan --pattern "temp_session:*" | head -n 20000 | xargs redis-cli -h cache.internal UNLINK'
          ],
          runbookId: 'RB-045',
          runbookTitle: 'Redis Cluster Memory Eviction Policy & Node Failover'
        };

        similarList = [
          {
            id: 'INC-0890',
            title: 'Redis OOM Crash Due to Missing TTL',
            similarity: 95,
            resolution: 'Switched to allkeys-lru and deleted stale keys.'
          }
        ];
        canTrain = true;
      } else if (q.includes('train') || q.includes('model') || q.includes('learning')) {
        responseText =
          "You can fine-tune the Organizational Memory model with the current incident and approved post-mortems! Training reinforces the neural vector embeddings so that future engineers facing this exact anomaly get recommended this solution automatically.";
        canTrain = true;
      } else {
        responseText =
          `I analyzed your query: "${query}". Based on active incident context (${activeContextIncident?.id || 'INC-1042'}: ${activeContextIncident?.title || 'Payment API Latency'}), I recommend verifying HikariCP connection limits and reviewing Runbook RB-021. Would you like me to generate the exact CLI command sequence or run a diagnostic test?`;

        solutionObj = {
          title: 'Standard Diagnostic & Mitigation Sequence',
          summary: 'Verify microservice health probe and inspect waiting query locks.',
          confidence: 90,
          steps: [
            'Check microservice logs for timeout stack traces',
            'Examine database connection pool metrics',
            'Consult recommended runbook for safe mitigation'
          ],
          runbookId: 'RB-021',
          runbookTitle: 'Database Connection Pool Recovery'
        };
      }

      sounds.playAiMatchChime();
      setMessages((prev) => [
        ...prev,
        {
          id: 'agent-' + Date.now(),
          sender: 'agent',
          timestamp: 'Just now',
          text: responseText,
          incidentId: activeContextId || undefined,
          solution: solutionObj,
          similarIncidents: similarList,
          canTrainModel: canTrain
        }
      ]);
      setIsGenerating(false);
    }, 700);
  };

  return (
    <AIAgentContext.Provider
      value={{
        isChatOpen,
        openChat,
        closeChat,
        toggleChat,
        messages,
        sendMessage,
        activeContextIncident,
        setActiveContextIncidentId: (id) => setActiveContextId(id),
        clearMessages,
        isGenerating,
        currentModelVersion
      }}
    >
      {children}
    </AIAgentContext.Provider>
  );
};

export const useAIAgent = () => {
  const context = useContext(AIAgentContext);
  if (!context) {
    throw new Error('useAIAgent must be used within an AIAgentProvider');
  }
  return context;
};
