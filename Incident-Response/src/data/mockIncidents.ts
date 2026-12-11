import { Incident, SystemServiceStatus, NotificationItem } from '../types';

export const INITIAL_INCIDENTS: Incident[] = [
  {
    id: 'INC-1042',
    title: 'Payment API Latency Spike & Worker Starvation',
    description: 'Elevated checkout latency observed on US-East production cluster. Checkout response times have exceeded 2,400ms, with HikariCP connection pool timeouts and cascading 504 errors on the gateway.',
    service: 'Payment API',
    environment: 'production',
    severity: 'critical',
    status: 'investigating',
    detectedAt: '2026-09-28T09:42:00Z',
    assignedTo: 'Arjun Mehta',
    reporter: 'Datadog Anomaly Monitor (P1-Alert)',
    affectedUsers: 14200,
    errorMessage: 'org.postgresql.util.PSQLException: Connection to 10.0.4.12:5432 refused / HikariPool-1 - Connection is not available, request timed out after 30000ms',
    technicalLogs: `[2026-09-28 09:41:58.102 UTC] WARN  [payment-service,c184,span-91] com.zaxxer.hikari.pool.HikariPool: HikariPool-1 - Connection is not available, request timed out after 30005ms.
[2026-09-28 09:42:01.320 UTC] ERROR [payment-service,c184,span-92] c.r.p.controllers.CheckoutController: Failed to complete authorization for intent_99214: DbTimeoutException
[2026-09-28 09:42:03.441 UTC] WARN  [ingress-envoy,c184] upstream response timeout: 504 Gateway Timeout on POST /v1/payments/process
[2026-09-28 09:42:06.882 UTC] ERROR [payment-worker-84b8d7] org.postgresql.util.PSQLException: FATAL: remaining connection slots are reserved for non-replication superuser connections
[2026-09-28 09:42:10.155 UTC] ALERT [Prometheus-Alertmanager] Service: payment-api, Metric: http_requests_p99_latency_seconds > 2.0s for 3m`,
    tags: ['Payment API', 'Postgres', 'HikariCP', 'Latency', 'P1'],
    timeline: [
      {
        id: 'evt-1',
        timestamp: '2026-09-28T09:42:00Z',
        type: 'alert',
        title: 'Incident INC-1042 created automatically',
        description: 'Triggered by Datadog P1 Anomaly Monitor: p99 latency exceeded 2400ms threshold.',
        actor: 'Datadog Alertmanager'
      },
      {
        id: 'evt-2',
        timestamp: '2026-09-28T09:43:10Z',
        type: 'ai_analysis',
        title: 'RecallOps AI initiated neural diagnostic scan',
        description: 'Ingested stack trace and error logs. Analyzing vector embeddings across 1,284 historical incident post-mortems.',
        actor: 'RecallOps AI Agent',
        isAiGenerated: true
      },
      {
        id: 'evt-3',
        timestamp: '2026-09-28T09:45:00Z',
        type: 'ai_analysis',
        title: 'AI matched 3 similar incidents in organizational memory',
        description: 'Found INC-0871 (94% similarity), INC-0612 (88% similarity), and INC-0430 (81% similarity). Identified root cause: HikariCP pool starvation.',
        actor: 'RecallOps AI Agent',
        isAiGenerated: true
      },
      {
        id: 'evt-4',
        timestamp: '2026-09-28T09:47:00Z',
        type: 'runbook_exec',
        title: 'Runbook RB-021 recommended by AI',
        description: 'Generated mitigation strategy: Dynamically elevate DB_POOL_MAX_SIZE from 50 to 100 and execute rolling restart.',
        actor: 'RecallOps AI Agent',
        isAiGenerated: true
      },
      {
        id: 'evt-5',
        timestamp: '2026-09-28T09:51:00Z',
        type: 'action_taken',
        title: 'Engineer acknowledged recommendation',
        description: 'Lead SRE Arjun Mehta accepted AI-generated diagnosis and opened Runbook RB-021 execution drawer.',
        actor: 'Arjun Mehta'
      }
    ],
    aiAnalysis: {
      confidenceScore: 94,
      likelyService: 'Payment API',
      potentialRootCause: 'Database connection pool exhaustion under sudden traffic burst; HikariCP waiting threads exceeded max capacity (50/50 pool saturated).',
      blastRadius: 'All incoming customer checkouts in US-East region; ~14,200 active cart sessions impacted with elevated latency or 504 timeouts.',
      affectedComponents: ['payment-api pods', 'checkout-controller', 'HikariPool-1', 'aurora-pg-primary'],
      recommendedResolution: {
        title: 'Dynamic Pool Expansion & Rolling Worker Restart',
        summary: 'Based on 3 validated historical incidents, increase DB_POOL_MAX_SIZE from 50 to 100 connections via ConfigMap patch and perform zero-downtime rolling restart of payment pods.',
        steps: [
          'Verify Hikari connection metrics via internal health probe',
          'Patch ConfigMap payment-config with DB_POOL_MAX_SIZE=100',
          'Execute kubectl rollout restart deployment/payment-api -n production',
          'Monitor p99 latency to confirm recovery below 120ms'
        ],
        runbookId: 'RB-021',
        historicalSuccessRate: 94,
        usedInCount: 14
      },
      similarIncidents: [
        {
          id: 'sim-1',
          incidentId: 'INC-0871',
          title: 'Payment API Latency Spike - DB Connection Pool Starvation',
          similarityScore: 0.94,
          rootCause: 'Database connection pool exhausted under 4x traffic surge during flash checkout. Thread starvation cascaded to gateway timeouts.',
          resolution: 'Dynamically increased pool capacity from 50 to 100 connections via ConfigMap, patched database server max_connections, and performed rolling worker restart.',
          resolvedAt: '2026-07-14T15:10:00Z',
          runbookId: 'RB-021',
          runbookTitle: 'Database Connection Pool Recovery & Worker Scale',
          service: 'Payment API',
          relevanceExplanation: 'Identical HikariPool-1 timeout stack trace and symptom profile (504 Gateway Timeouts under checkout surge).'
        },
        {
          id: 'sim-2',
          incidentId: 'INC-0612',
          title: 'Checkout Microservice Worker Starvation Under DB Lock Contention',
          similarityScore: 0.88,
          rootCause: 'Unindexed order_reference_idx query inside payment confirmation transaction held row locks for > 4.2 seconds.',
          resolution: 'Killed long-running lock queries, applied concurrent index on orders table, and adjusted transaction timeout.',
          resolvedAt: '2026-06-03T12:05:00Z',
          runbookId: 'RB-021',
          runbookTitle: 'Database Connection Pool Recovery & Worker Scale',
          service: 'Payment API',
          relevanceExplanation: 'Shares database query wait queues and worker starvation symptoms.'
        },
        {
          id: 'sim-3',
          incidentId: 'INC-0430',
          title: 'Payment Gateway Circuit Breaker Thrashing During External PSP Glitch',
          similarityScore: 0.81,
          rootCause: 'Upstream payment processor returned intermittent TCP resets causing circuit breaker to toggle open and closed.',
          resolution: 'Tuned sliding window evaluation time to 60s and rerouted 100% of fallback payments to backup PSP gateway.',
          resolvedAt: '2026-04-18T17:30:00Z',
          service: 'Payment API',
          relevanceExplanation: 'High correlation on payment endpoint timeout error codes and checkout failure rate.'
        }
      ],
      analysisSteps: [
        {
          name: 'Incident Context Ingestion',
          status: 'completed',
          detail: 'Parsed 15 log trace lines and error signatures from payment-api microservice.',
          durationMs: 420
        },
        {
          name: 'Organizational Memory Search',
          status: 'completed',
          detail: 'Scanned 1,284 historical post-mortems and resolutions in vector index.',
          durationMs: 780
        },
        {
          name: 'Vector Semantic Matching',
          status: 'completed',
          detail: 'Extracted 3 similar incidents with >80% semantic cosine similarity.',
          durationMs: 510
        },
        {
          name: 'Runbook & Resolution Synthesis',
          status: 'completed',
          detail: 'Matched verified Runbook RB-021 with 94% historical success rate.',
          durationMs: 340
        }
      ]
    }
  },
  {
    id: 'INC-1039',
    title: 'OAuth JWKS Token Signing Key Validation Failures',
    description: 'Mobile clients receiving 401 Unauthorized upon attempting to refresh session tokens after scheduled certificate maintenance.',
    service: 'Authentication',
    environment: 'production',
    severity: 'high',
    status: 'identified',
    detectedAt: '2026-09-28T07:15:00Z',
    assignedTo: 'Sarah Chen',
    reporter: 'Sentry Alert Engine',
    affectedUsers: 5300,
    errorMessage: 'JsonWebTokenError: invalid signature; key ID "kid_2026_q3_01" not present in cached JWKS registry',
    tags: ['Auth', 'JWT', 'Security', 'P2'],
    timeline: [
      {
        id: 'evt-101',
        timestamp: '2026-09-28T07:15:00Z',
        type: 'alert',
        title: 'Sentry Spike: Auth 401 Unauthorized',
        description: 'Detected 401 rate spiking to 8.2% across mobile API gateways.',
        actor: 'Sentry Webhook'
      },
      {
        id: 'evt-102',
        timestamp: '2026-09-28T07:18:00Z',
        type: 'ai_analysis',
        title: 'RecallOps AI matched INC-0995 (98% similarity)',
        description: 'Root cause identified as stale Redis JWKS cache after KMS key rotation. Suggested Runbook RB-014.',
        actor: 'RecallOps AI Agent',
        isAiGenerated: true
      }
    ]
  },
  {
    id: 'INC-1038',
    title: 'PostgreSQL Read-Replica Replication Delay Exceeding 120s',
    service: 'Database (PostgreSQL)',
    environment: 'production',
    severity: 'medium',
    status: 'resolved',
    detectedAt: '2026-09-27T22:10:00Z',
    resolvedAt: '2026-09-27T22:42:00Z',
    assignedTo: 'Elena Rostova',
    reporter: 'CloudWatch Aurora Metric',
    affectedUsers: 1200,
    errorMessage: 'PostgresReplicationLagAlert: read-replica-02 lag is 128.4 seconds',
    tags: ['Database', 'Postgres', 'Replication'],
    resolutionNotes: 'Paused background analytics ETL queries using Runbook RB-032. Replication lag normalized to 140ms in 15 minutes.',
    learnedMemoryId: 'MEM-698',
    timeline: [
      {
        id: 'evt-201',
        timestamp: '2026-09-27T22:10:00Z',
        type: 'alert',
        title: 'Replication lag metric alarm fired',
        description: 'Replica-02 crossed 120s threshold.',
        actor: 'AWS CloudWatch'
      },
      {
        id: 'evt-202',
        timestamp: '2026-09-27T22:42:00Z',
        type: 'resolution',
        title: 'Incident resolved',
        description: 'Lag stabilized. Applied Runbook RB-032.',
        actor: 'Elena Rostova'
      },
      {
        id: 'evt-203',
        timestamp: '2026-09-27T22:45:00Z',
        type: 'learning_saved',
        title: 'Organizational Memory updated',
        description: 'Captured prevention strategy regarding ETL read isolation.',
        actor: 'RecallOps AI Agent',
        isAiGenerated: true
      }
    ]
  },
  {
    id: 'INC-1035',
    title: 'Redis Cluster Memory Eviction Threshold Exceeded (96%)',
    service: 'Cache Layer (Redis)',
    environment: 'production',
    severity: 'high',
    status: 'mitigating',
    detectedAt: '2026-09-27T19:30:00Z',
    assignedTo: 'Devon King',
    reporter: 'Prometheus Alertmanager',
    affectedUsers: 4800,
    errorMessage: 'OOM command not allowed when used memory > maxmemory',
    tags: ['Redis', 'Cache', 'Performance'],
    timeline: [
      {
        id: 'evt-301',
        timestamp: '2026-09-27T19:30:00Z',
        type: 'alert',
        title: 'Redis MaxMemory High Alert',
        description: 'Memory consumption reached 30.8GB / 32GB.',
        actor: 'Prometheus'
      },
      {
        id: 'evt-302',
        timestamp: '2026-09-27T19:33:00Z',
        type: 'ai_analysis',
        title: 'RecallOps AI matched INC-0890 (95% similarity)',
        description: 'Recommended Runbook RB-045: Eviction policy switch and dead session key scan.',
        actor: 'RecallOps AI Agent',
        isAiGenerated: true
      }
    ]
  },
  {
    id: 'INC-1033',
    title: 'API Gateway Ingress Spike & Edge Rate-Limit Saturation',
    service: 'API Gateway',
    environment: 'production',
    severity: 'medium',
    status: 'monitoring',
    detectedAt: '2026-09-27T14:15:00Z',
    assignedTo: 'Marcus Vance',
    reporter: 'Cloudflare Analytics',
    affectedUsers: 850,
    errorMessage: 'HTTP 429 Too Many Requests surge on /v2/catalog/search from IP ASN 14061',
    tags: ['Gateway', 'WAF', 'RateLimit'],
    timeline: [
      {
        id: 'evt-401',
        timestamp: '2026-09-27T14:15:00Z',
        type: 'alert',
        title: 'Ingress traffic surge alert',
        description: 'Unusual query volume detected from scraper network.',
        actor: 'Cloudflare'
      }
    ]
  },
  {
    id: 'INC-1031',
    title: 'Order Processing SQS Dead Letter Queue Depth Surge',
    service: 'Order Service',
    environment: 'production',
    severity: 'medium',
    status: 'resolved',
    detectedAt: '2026-09-26T16:00:00Z',
    resolvedAt: '2026-09-26T16:48:00Z',
    assignedTo: 'Priya Sharma',
    reporter: 'AWS SQS Alarm',
    affectedUsers: 340,
    errorMessage: 'DLQ depth > 250: com.fasterxml.jackson.databind.exc.MismatchedInputException',
    tags: ['Order Service', 'SQS', 'DLQ'],
    resolutionNotes: 'Deployed schema patch and redrove messages using Runbook RB-019.',
    timeline: [
      {
        id: 'evt-501',
        timestamp: '2026-09-26T16:00:00Z',
        type: 'alert',
        title: 'SQS DLQ Alarm',
        description: 'Order DLQ reached 340 messages.',
        actor: 'AWS CloudWatch'
      },
      {
        id: 'evt-502',
        timestamp: '2026-09-26T16:48:00Z',
        type: 'resolution',
        title: 'Orders reprocessed & DLQ cleared',
        description: 'Hotfix applied and redrive completed.',
        actor: 'Priya Sharma'
      }
    ]
  },
  {
    id: 'INC-1029',
    title: 'FCM Push Notification Handshake Latency Spike',
    service: 'Notification Service',
    environment: 'production',
    severity: 'low',
    status: 'resolved',
    detectedAt: '2026-09-26T08:20:00Z',
    resolvedAt: '2026-09-26T08:55:00Z',
    assignedTo: 'Alex Wong',
    reporter: 'Synthetic Push Monitor',
    affectedUsers: 2100,
    errorMessage: 'Upstream FCM SSL handshake timeout after 5000ms',
    tags: ['Notification', 'Push', 'ThirdParty'],
    timeline: []
  },
  {
    id: 'INC-1026',
    title: 'User Profile Graph Edge Inconsistency on Multi-Tenant Account',
    service: 'User Service',
    environment: 'staging',
    severity: 'low',
    status: 'resolved',
    detectedAt: '2026-09-25T11:00:00Z',
    resolvedAt: '2026-09-25T12:15:00Z',
    assignedTo: 'Sarah Chen',
    reporter: 'Staging Smoke Suite',
    affectedUsers: 0,
    errorMessage: 'Neo4j NotFoundException: Node(48291) does not have expected HAS_ORGANIZATION relationship',
    tags: ['User Service', 'Neo4j', 'Staging'],
    timeline: []
  },
  {
    id: 'INC-1022',
    title: 'Inventory Service Optimistic Lock Rollbacks on Flash Item',
    service: 'Inventory Service',
    environment: 'production',
    severity: 'high',
    status: 'resolved',
    detectedAt: '2026-09-24T18:00:00Z',
    resolvedAt: '2026-09-24T18:35:00Z',
    assignedTo: 'Arjun Mehta',
    reporter: 'Checkout Error Tracker',
    affectedUsers: 6400,
    errorMessage: 'OptimisticLockException: Row was updated or deleted by another transaction (or unsaved-value mapping was incorrect)',
    tags: ['Inventory', 'Concurrency', 'Postgres'],
    timeline: []
  },
  {
    id: 'INC-1019',
    title: 'NodeJS V8 Heap Growth in Payment Webhook Consumer',
    service: 'Payment API',
    environment: 'production',
    severity: 'medium',
    status: 'resolved',
    detectedAt: '2026-09-23T20:10:00Z',
    resolvedAt: '2026-09-23T21:05:00Z',
    assignedTo: 'Devon King',
    reporter: 'Prometheus Container Memory Monitor',
    affectedUsers: 180,
    errorMessage: 'FATAL ERROR: CALL_AND_RETRY_LAST Allocation failed - JavaScript heap out of memory',
    tags: ['Payment API', 'Memory Leak', 'NodeJS'],
    timeline: []
  },
  {
    id: 'INC-1015',
    title: 'CoreDNS Packet Loss During Scheduled Autoscaling Surge',
    service: 'API Gateway',
    environment: 'production',
    severity: 'critical',
    status: 'resolved',
    detectedAt: '2026-09-22T06:30:00Z',
    resolvedAt: '2026-09-22T07:12:00Z',
    assignedTo: 'Marcus Vance',
    reporter: 'Kubelet DNS Liveness Probe',
    affectedUsers: 18900,
    errorMessage: 'dial tcp: lookup auth.internal on 10.96.0.10:53: read udp 10.244.2.14:48191->10.96.0.10:53: i/o timeout',
    tags: ['Kubernetes', 'DNS', 'Infrastructure'],
    timeline: []
  },
  {
    id: 'INC-1012',
    title: 'Elasticsearch Log Index Shard Allocation Flooded',
    service: 'Notification Service',
    environment: 'production',
    severity: 'low',
    status: 'resolved',
    detectedAt: '2026-09-21T13:40:00Z',
    resolvedAt: '2026-09-21T14:30:00Z',
    assignedTo: 'Alex Wong',
    reporter: 'Elasticsearch Cluster Health Probe',
    affectedUsers: 0,
    errorMessage: 'ClusterBlockException: blocked by: [TOO_MANY_REQUESTS/12/disk usage exceeded flood-stage watermark]',
    tags: ['Elasticsearch', 'Storage', 'Monitoring'],
    timeline: []
  },
  {
    id: 'INC-1008',
    title: 'Intermittent SSL Handshake Failures on Legacy Client Handsets',
    service: 'API Gateway',
    environment: 'production',
    severity: 'low',
    status: 'resolved',
    detectedAt: '2026-09-20T10:15:00Z',
    resolvedAt: '2026-09-20T11:20:00Z',
    assignedTo: 'Sarah Chen',
    reporter: 'Edge CDN Latency Monitor',
    affectedUsers: 420,
    errorMessage: 'SSL_ERROR_NO_CYPHER_OVERLAP: TLS 1.0/1.1 disabled on ingress envoy listener',
    tags: ['SSL', 'Security', 'Edge'],
    timeline: []
  },
  {
    id: 'INC-1004',
    title: 'Database Primary Vacuum Freeze Write Blockage',
    service: 'Database (PostgreSQL)',
    environment: 'production',
    severity: 'critical',
    status: 'resolved',
    detectedAt: '2026-09-18T03:00:00Z',
    resolvedAt: '2026-09-18T04:10:00Z',
    assignedTo: 'Elena Rostova',
    reporter: 'PostgreSQL Datfrozenxid Sentinel',
    affectedUsers: 22000,
    errorMessage: 'WARNING: database "recallops_prod" must be vacuumed within 1000000 transactions to prevent wraparound data loss',
    tags: ['Database', 'Postgres', 'Vacuum'],
    timeline: []
  },
  {
    id: 'INC-1001',
    title: 'Kafka Consumer Partition Rebalance Loop Under GC Pressure',
    service: 'Order Service',
    environment: 'production',
    severity: 'high',
    status: 'resolved',
    detectedAt: '2026-09-15T15:20:00Z',
    resolvedAt: '2026-09-15T16:05:00Z',
    assignedTo: 'Priya Sharma',
    reporter: 'Burrow Kafka Consumer Lag Monitor',
    affectedUsers: 3900,
    errorMessage: 'CommitFailedException: Offset commit cannot be completed since the group has already rebalanced and assigned the partitions to another member',
    tags: ['Kafka', 'Order Service', 'JVM'],
    timeline: []
  }
];

export const INITIAL_SERVICES: SystemServiceStatus[] = [
  {
    name: 'API Gateway',
    status: 'operational',
    latencyMs: 24,
    uptimePercentage: 99.98,
    lastIncidentDate: '5 days ago'
  },
  {
    name: 'Authentication',
    status: 'operational',
    latencyMs: 38,
    uptimePercentage: 99.95,
    lastIncidentDate: 'Yesterday'
  },
  {
    name: 'Payment API',
    status: 'degraded',
    latencyMs: 1240,
    uptimePercentage: 98.42,
    lastIncidentDate: 'Active (INC-1042)'
  },
  {
    name: 'Database (PostgreSQL)',
    status: 'operational',
    latencyMs: 12,
    uptimePercentage: 99.99,
    lastIncidentDate: 'Yesterday'
  },
  {
    name: 'Order Service',
    status: 'operational',
    latencyMs: 45,
    uptimePercentage: 99.92,
    lastIncidentDate: '2 days ago'
  },
  {
    name: 'Cache Layer (Redis)',
    status: 'operational',
    latencyMs: 4,
    uptimePercentage: 99.96,
    lastIncidentDate: 'Yesterday'
  },
  {
    name: 'Notification Service',
    status: 'operational',
    latencyMs: 52,
    uptimePercentage: 99.91,
    lastIncidentDate: '2 days ago'
  },
  {
    name: 'Inventory Service',
    status: 'operational',
    latencyMs: 31,
    uptimePercentage: 99.94,
    lastIncidentDate: '4 days ago'
  }
];

export const INITIAL_NOTIFICATIONS: NotificationItem[] = [
  {
    id: 'notif-1',
    timestamp: '2 min ago',
    type: 'critical_incident',
    title: 'Critical incident detected: INC-1042',
    message: 'Payment API Latency Spike & Worker Starvation triggered in Production.',
    read: false,
    link: '/incidents/INC-1042',
    metadata: { incidentId: 'INC-1042' }
  },
  {
    id: 'notif-2',
    timestamp: '5 min ago',
    type: 'ai_match',
    title: 'AI found 3 similar historical incidents',
    message: '94% semantic match with INC-0871 in organizational memory.',
    read: false,
    link: '/incidents/INC-1042',
    metadata: { incidentId: 'INC-1042', similarity: 94 }
  },
  {
    id: 'notif-3',
    timestamp: '7 min ago',
    type: 'runbook_recommendation',
    title: 'Runbook RB-021 recommended',
    message: 'Database Connection Pool Recovery recommended with 94% historical success rate.',
    read: false,
    link: '/runbooks/RB-021',
    metadata: { runbookId: 'RB-021' }
  },
  {
    id: 'notif-4',
    timestamp: '4 hours ago',
    type: 'incident_resolved',
    title: 'Incident INC-1038 resolved',
    message: 'PostgreSQL Read-Replica Lag mitigated in 32 min.',
    read: true,
    link: '/incidents/INC-1038'
  },
  {
    id: 'notif-5',
    timestamp: 'Yesterday',
    type: 'new_learning',
    title: 'New learning added to memory',
    message: 'LRN-501 approved: Connection pool capacity rules stored in Organizational Memory.',
    read: true,
    link: '/learning'
  }
];
