import { AIAnalysisResult, Incident, ServiceName } from '../types';
import { mockMemoryService } from './mockMemoryService';
import { mockRunbookService } from './mockRunbookService';

export const mockAIService = {
  async analyzeIncident(
    incident: Partial<Incident>,
    onProgress?: (step: number, total: number, message: string) => void
  ): Promise<AIAnalysisResult> {
    const service = (incident.service || 'Payment API') as ServiceName;
    const title = incident.title || '';
    const desc = incident.description || '';
    const logs = incident.technicalLogs || '';
    const combinedText = `${title} ${desc} ${logs}`.toLowerCase();

    // Step 1: Context parsing
    if (onProgress) onProgress(1, 4, 'Understanding incident context & log traces...');
    await new Promise((r) => setTimeout(r, 650));

    // Step 2: Memory vector scan
    if (onProgress) onProgress(2, 4, 'Searching organizational memory across 1,284 historical post-mortems...');
    await new Promise((r) => setTimeout(r, 750));

    // Step 3: Semantic comparison
    if (onProgress) onProgress(3, 4, 'Comparing historical vector embeddings & root causes...');
    await new Promise((r) => setTimeout(r, 650));

    // Step 4: Runbook synthesis
    if (onProgress) onProgress(4, 4, 'Synthesizing tailored resolution & runbook matching...');
    await new Promise((r) => setTimeout(r, 550));

    // Determine matches based on input or defaults
    const allMemories = mockMemoryService.getMemories();
    const runbooks = mockRunbookService.getRunbooks();

    let targetRunbook = runbooks.find((r) => r.service === service) || runbooks[0];
    let potentialRootCause = 'Database connection pool exhaustion under sudden traffic burst; HikariCP waiting threads exceeded max capacity.';
    let blastRadius = 'Upstream checkout workflows experiencing elevated p99 latency (>2,200ms); customer payment failures.';
    let confidence = 94;

    if (combinedText.includes('auth') || combinedText.includes('token') || combinedText.includes('jwt') || combinedText.includes('jwks')) {
      targetRunbook = runbooks.find((r) => r.id === 'RB-014') || targetRunbook;
      potentialRootCause = 'Stale JWKS public keys in Redis cache following automated KMS certificate rotation.';
      blastRadius = 'Mobile and single sign-on user sessions failing with HTTP 401 Unauthorized.';
      confidence = 96;
    } else if (combinedText.includes('lag') || combinedText.includes('replica') || combinedText.includes('postgres')) {
      targetRunbook = runbooks.find((r) => r.id === 'RB-032') || targetRunbook;
      potentialRootCause = 'Unbounded analytics ETL queries consuming read-replica I/O and stalling WAL log replay.';
      blastRadius = 'Read requests returning stale data; downstream reporting dashboards stalled.';
      confidence = 92;
    } else if (combinedText.includes('redis') || combinedText.includes('oom') || combinedText.includes('memory')) {
      targetRunbook = runbooks.find((r) => r.id === 'RB-045') || targetRunbook;
      potentialRootCause = 'Redis maxmemory threshold reached due to cache keys created without TTL expiration.';
      blastRadius = 'Cache misses triggering cascade database load; write operations failing with OOM command not allowed.';
      confidence = 95;
    }

    // Find similar historical memories
    const relevantMemories = allMemories.filter((m) => m.service === service || m.similarityKeywords.some((k) => combinedText.includes(k)));
    const selectedMemories = relevantMemories.slice(0, 3);

    const similarIncidents = selectedMemories.map((m, index) => {
      const score = index === 0 ? 0.94 : index === 1 ? 0.88 : 0.81;
      return {
        id: `sim-${m.id}`,
        incidentId: m.sourceIncidentId,
        title: m.title,
        similarityScore: score,
        rootCause: m.rootCause,
        resolution: m.resolution,
        resolvedAt: m.createdAt,
        runbookId: targetRunbook.id,
        runbookTitle: targetRunbook.title,
        service: m.service,
        relevanceExplanation: `Semantic correlation on error traces, ${m.service} architecture pattern, and incident timeline.`
      };
    });

    return {
      confidenceScore: confidence,
      likelyService: service,
      potentialRootCause: potentialRootCause,
      blastRadius: blastRadius,
      affectedComponents: [`${service.toLowerCase().replace(/[^a-z0-9]/g, '-')}-workers`, 'ingress-proxy', 'metrics-agent'],
      recommendedResolution: {
        title: targetRunbook.title,
        summary: `Based on ${similarIncidents.length} validated historical incidents in organizational memory, apply ${targetRunbook.title} (Runbook ${targetRunbook.id}).`,
        steps: targetRunbook.steps.slice(0, 4).map((s) => s.instruction),
        runbookId: targetRunbook.id,
        historicalSuccessRate: targetRunbook.successRate,
        usedInCount: targetRunbook.executionCount
      },
      similarIncidents: similarIncidents,
      analysisSteps: [
        {
          name: 'Incident Context Ingestion',
          status: 'completed',
          detail: 'Extracted failure signatures, stack traces, and component topologies.',
          durationMs: 420
        },
        {
          name: 'Organizational Memory Search',
          status: 'completed',
          detail: 'Surveyed 1,284 historical post-mortems and resolutions in vector index.',
          durationMs: 780
        },
        {
          name: 'Vector Semantic Matching',
          status: 'completed',
          detail: `Matched ${similarIncidents.length} past incidents with high cosine similarity score.`,
          durationMs: 510
        },
        {
          name: 'Runbook & Resolution Synthesis',
          status: 'completed',
          detail: `Synthesized remediation plan using verified Runbook ${targetRunbook.id}.`,
          durationMs: 340
        }
      ]
    };
  }
};
