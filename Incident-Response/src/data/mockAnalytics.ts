export interface AnalyticsData {
  mttrTrend: { month: string; mttrMinutes: number; memoryEntries: number }[];
  incidentVolume: { month: string; critical: number; high: number; medium: number; low: number }[];
  severityDistribution: { severity: string; count: number; percentage: number; color: string }[];
  serviceHealthScore: { service: string; incidentCount: number; mttrMin: number; healthPercent: number }[];
  runbookUsage: { runbookId: string; title: string; timesUsed: number; successRate: number }[];
  knowledgeGrowth: { month: string; memories: number; reusableResolutions: number; knowledgeReuseRate: number }[];
  kpis: {
    activeIncidents: number;
    criticalIncidents: number;
    resolvedToday: number;
    avgResolutionTimeMin: number;
    knowledgeReusePercent: number;
    totalMemoryEntries: number;
    aiAcceptanceRate: number;
    mttrReductionPercent: number;
  };
}

export const INITIAL_ANALYTICS: AnalyticsData = {
  kpis: {
    activeIncidents: 12,
    criticalIncidents: 2,
    resolvedToday: 18,
    avgResolutionTimeMin: 32,
    knowledgeReusePercent: 78,
    totalMemoryEntries: 1284,
    aiAcceptanceRate: 89.4,
    mttrReductionPercent: 62
  },
  mttrTrend: [
    { month: 'Jan', mttrMinutes: 84, memoryEntries: 320 },
    { month: 'Feb', mttrMinutes: 72, memoryEntries: 480 },
    { month: 'Mar', mttrMinutes: 61, memoryEntries: 640 },
    { month: 'Apr', mttrMinutes: 53, memoryEntries: 810 },
    { month: 'May', mttrMinutes: 42, memoryEntries: 990 },
    { month: 'Jun', mttrMinutes: 38, memoryEntries: 1140 },
    { month: 'Jul', mttrMinutes: 35, memoryEntries: 1210 },
    { month: 'Aug', mttrMinutes: 33, memoryEntries: 1260 },
    { month: 'Sep', mttrMinutes: 32, memoryEntries: 1284 }
  ],
  incidentVolume: [
    { month: 'Apr', critical: 6, high: 14, medium: 28, low: 40 },
    { month: 'May', critical: 5, high: 12, medium: 24, low: 36 },
    { month: 'Jun', critical: 4, high: 11, medium: 21, low: 34 },
    { month: 'Jul', critical: 3, high: 9, medium: 18, low: 30 },
    { month: 'Aug', critical: 3, high: 8, medium: 16, low: 27 },
    { month: 'Sep', critical: 2, high: 7, medium: 15, low: 24 }
  ],
  severityDistribution: [
    { severity: 'Critical', count: 18, percentage: 8, color: '#f43f5e' },
    { severity: 'High', count: 42, percentage: 19, color: '#f59e0b' },
    { severity: 'Medium', count: 76, percentage: 34, color: '#eab308' },
    { severity: 'Low', count: 88, percentage: 39, color: '#10b981' }
  ],
  serviceHealthScore: [
    { service: 'Payment API', incidentCount: 24, mttrMin: 34, healthPercent: 98.4 },
    { service: 'Database (PostgreSQL)', incidentCount: 19, mttrMin: 28, healthPercent: 99.2 },
    { service: 'API Gateway', incidentCount: 16, mttrMin: 22, healthPercent: 99.8 },
    { service: 'Authentication', incidentCount: 14, mttrMin: 18, healthPercent: 99.6 },
    { service: 'Cache Layer (Redis)', incidentCount: 11, mttrMin: 15, healthPercent: 99.7 },
    { service: 'Order Service', incidentCount: 13, mttrMin: 29, healthPercent: 99.3 },
    { service: 'Notification Service', incidentCount: 9, mttrMin: 21, healthPercent: 99.5 },
    { service: 'Inventory Service', incidentCount: 7, mttrMin: 25, healthPercent: 99.4 }
  ],
  runbookUsage: [
    { runbookId: 'RB-021', title: 'Database Connection Pool Recovery', timesUsed: 142, successRate: 94 },
    { runbookId: 'RB-032', title: 'PostgreSQL Read-Replica Lag Mitigation', timesUsed: 118, successRate: 92 },
    { runbookId: 'RB-019', title: 'Order Queue Dead-Letter Drain', timesUsed: 104, successRate: 95 },
    { runbookId: 'RB-014', title: 'OAuth JWKS Token Signing Key Flush', timesUsed: 89, successRate: 98 },
    { runbookId: 'RB-088', title: 'Kubernetes Pod Memory Eviction', timesUsed: 88, successRate: 91 },
    { runbookId: 'RB-045', title: 'Redis Cluster Memory Eviction Policy', timesUsed: 76, successRate: 90 }
  ],
  knowledgeGrowth: [
    { month: 'Jan', memories: 320, reusableResolutions: 210, knowledgeReuseRate: 38 },
    { month: 'Feb', memories: 480, reusableResolutions: 330, knowledgeReuseRate: 46 },
    { month: 'Mar', memories: 640, reusableResolutions: 450, knowledgeReuseRate: 54 },
    { month: 'Apr', memories: 810, reusableResolutions: 590, knowledgeReuseRate: 61 },
    { month: 'May', memories: 990, reusableResolutions: 720, knowledgeReuseRate: 68 },
    { month: 'Jun', memories: 1140, reusableResolutions: 810, knowledgeReuseRate: 74 },
    { month: 'Jul', memories: 1210, reusableResolutions: 830, knowledgeReuseRate: 76 },
    { month: 'Aug', memories: 1260, reusableResolutions: 840, knowledgeReuseRate: 77 },
    { month: 'Sep', memories: 1284, reusableResolutions: 846, knowledgeReuseRate: 78 }
  ]
};
