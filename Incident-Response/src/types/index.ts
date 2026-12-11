export type Severity = 'critical' | 'high' | 'medium' | 'low';

export type IncidentStatus = 'investigating' | 'identified' | 'mitigating' | 'monitoring' | 'resolved';

export type Environment = 'production' | 'staging' | 'development';

export type ServiceName =
  | 'Payment API'
  | 'Authentication'
  | 'User Service'
  | 'Database (PostgreSQL)'
  | 'Notification Service'
  | 'API Gateway'
  | 'Order Service'
  | 'Cache Layer (Redis)'
  | 'Inventory Service';

export interface User {
  id: string;
  name: string;
  email: string;
  organization: string;
  role: string;
  avatarUrl?: string;
  token?: string;
}

export interface IncidentTimelineEvent {
  id: string;
  timestamp: string;
  type: 'alert' | 'ai_analysis' | 'status_change' | 'action_taken' | 'runbook_exec' | 'note' | 'resolution' | 'learning_saved';
  title: string;
  description: string;
  actor: string;
  isAiGenerated?: boolean;
}

export interface SimilarIncidentMatch {
  id: string;
  incidentId: string;
  title: string;
  similarityScore: number; // e.g. 0.94 -> 94%
  rootCause: string;
  resolution: string;
  resolvedAt: string;
  runbookId?: string;
  runbookTitle?: string;
  service: ServiceName;
  relevanceExplanation: string;
}

export interface AIAnalysisResult {
  confidenceScore: number; // 0-100
  likelyService: ServiceName;
  potentialRootCause: string;
  blastRadius: string;
  affectedComponents: string[];
  recommendedResolution: {
    title: string;
    summary: string;
    steps: string[];
    runbookId: string;
    historicalSuccessRate: number;
    usedInCount: number;
  };
  similarIncidents: SimilarIncidentMatch[];
  analysisSteps: {
    name: string;
    status: 'pending' | 'in_progress' | 'completed';
    detail: string;
    durationMs?: number;
  }[];
}

export interface Incident {
  id: string; // e.g., "INC-1042"
  title: string;
  description?: string;
  service: ServiceName;
  environment: Environment;
  severity: Severity;
  status: IncidentStatus;
  detectedAt: string;
  resolvedAt?: string;
  assignedTo: string;
  reporter: string;
  affectedUsers: number;
  errorMessage?: string;
  technicalLogs?: string;
  tags: string[];
  aiAnalysis?: AIAnalysisResult;
  timeline: IncidentTimelineEvent[];
  resolutionNotes?: string;
  learnedMemoryId?: string;
}

export interface RunbookStep {
  stepNumber: number;
  title: string;
  command?: string;
  instruction: string;
  isAutomated: boolean;
  expectedResult: string;
}

export interface Runbook {
  id: string; // e.g., "RB-021"
  title: string;
  service: ServiceName;
  category: 'Database' | 'Networking' | 'Payments' | 'Authentication' | 'Infrastructure' | 'Performance';
  successRate: number; // 0-100
  lastUsed: string;
  lastUpdated: string;
  purpose: string;
  whenToUse: string;
  prerequisites: string[];
  steps: RunbookStep[];
  expectedResult: string;
  rollbackProcedure: string;
  relatedIncidents: string[];
  executionCount: number;
}

export interface MemoryEntry {
  id: string; // e.g., "MEM-842"
  sourceIncidentId: string;
  title: string;
  service: ServiceName;
  severity: Severity;
  environment: Environment;
  rootCause: string;
  resolution: string;
  lessonsLearned: string;
  preventionMeasures: string;
  tags: string[];
  similarityKeywords: string[];
  timesReused: number;
  successRate: number;
  confidenceScore: number;
  createdAt: string;
  lastRecalledAt: string;
  author: string;
  isValidated: boolean;
}

export interface LearningRecord {
  id: string; // e.g., "LRN-501"
  sourceIncidentId: string;
  incidentTitle: string;
  service: ServiceName;
  status: 'pending_approval' | 'approved' | 'rejected' | 'archived';
  keyLearning: string;
  rootCauseExtracted: string;
  resolutionCaptured: string;
  actionableFollowUps: string[];
  capturedAt: string;
  capturedBy: string;
  reviewedBy?: string;
  memoryEntryId?: string;
  tags: string[];
}

export interface SystemServiceStatus {
  name: ServiceName;
  status: 'operational' | 'degraded' | 'outage';
  latencyMs: number;
  uptimePercentage: number;
  lastIncidentDate: string;
}

export interface NotificationItem {
  id: string;
  timestamp: string;
  type: 'critical_incident' | 'ai_match' | 'runbook_recommendation' | 'incident_resolved' | 'new_learning';
  title: string;
  message: string;
  read: boolean;
  link?: string;
  metadata?: {
    incidentId?: string;
    similarity?: number;
    runbookId?: string;
  };
}

export interface GlobalSearchResult {
  category: 'Incidents' | 'Runbooks' | 'Memory' | 'Learning';
  id: string;
  title: string;
  subtitle: string;
  badgeText: string;
  badgeColor: string;
  link: string;
}
