import { LearningRecord } from '../types';

export const INITIAL_LEARNINGS: LearningRecord[] = [
  {
    id: 'LRN-501',
    sourceIncidentId: 'INC-1032',
    incidentTitle: 'Payment API Connection Pool Starvation & Worker Timeout',
    service: 'Payment API',
    status: 'approved',
    keyLearning: 'Restarting payment workers alone does not resolve connection pool exhaustion. Increasing pool capacity before restart reduced recurrence by 84%.',
    rootCauseExtracted: 'PostgreSQL connection starvation triggered by unexpected spike in checkout requests holding open sessions without closing HikariCP handles.',
    resolutionCaptured: 'Dynamic pool resize via ConfigMap patching to 100 connections followed by coordinated rolling restart.',
    actionableFollowUps: [
      'Audit checkout endpoint to ensure all database connections utilize try-with-resources blocks',
      'Increase Prometheus alert sensitivity at 70% pool saturation threshold',
      'Update Runbook RB-021 with explicit zero-downtime rolling restart flags'
    ],
    capturedAt: '2026-09-27T10:14:00Z',
    capturedBy: 'Arjun Mehta',
    reviewedBy: 'Marcus Vance',
    memoryEntryId: 'MEM-842',
    tags: ['Database', 'Payments', 'Connection Pool', 'HikariCP']
  },
  {
    id: 'LRN-502',
    sourceIncidentId: 'INC-1025',
    incidentTitle: 'JWKS Signature Verification Failures on Mobile Ingress',
    service: 'Authentication',
    status: 'approved',
    keyLearning: 'Auth token caches must allow a minimum 48-hour key overlap during certificate rotation to support lagging mobile app instances.',
    rootCauseExtracted: 'KMS public key rotation flushed local cert cache without a grace period for active client access tokens.',
    resolutionCaptured: 'Flushed stale Redis JWKS cache and deployed multi-key validation middleware.',
    actionableFollowUps: [
      'Implement multi-key JWKS endpoint supporting N and N-1 active keys',
      'Add pre-rotation synthetic check to verify dual-key support before deactivating older KID'
    ],
    capturedAt: '2026-09-24T18:22:00Z',
    capturedBy: 'Sarah Chen',
    reviewedBy: 'Elena Rostova',
    memoryEntryId: 'MEM-731',
    tags: ['Auth', 'OAuth', 'JWKS', 'Security']
  },
  {
    id: 'LRN-503',
    sourceIncidentId: 'INC-1018',
    incidentTitle: 'PostgreSQL Aurora Reader Replica Lagging 80+ Seconds',
    service: 'Database (PostgreSQL)',
    status: 'approved',
    keyLearning: 'Segregating analytics bulk read operations to dedicated reporting replicas prevents production checkout queries from reading stale snapshot data.',
    rootCauseExtracted: 'Unbounded analytics ETL job saturated disk I/O on primary read replica.',
    resolutionCaptured: 'Terminated offending queries, paused ETL cron, and provisioned dedicated reader endpoint for BI tools.',
    actionableFollowUps: [
      'Configure connection routing rule in PgBouncer to divert all queries with tag `workload=bi` to replica-3',
      'Set statement_timeout = 15000ms on all user-facing read replicas'
    ],
    capturedAt: '2026-09-21T11:45:00Z',
    capturedBy: 'Elena Rostova',
    reviewedBy: 'Marcus Vance',
    memoryEntryId: 'MEM-698',
    tags: ['Database', 'Postgres', 'Replication', 'I/O Bottleneck']
  },
  {
    id: 'LRN-504',
    sourceIncidentId: 'INC-1011',
    incidentTitle: 'Redis maxmemory OOM Crash on Session Store Cluster',
    service: 'Cache Layer (Redis)',
    status: 'approved',
    keyLearning: 'All caching client wrappers must strictly mandate a non-zero TTL parameter at compile time to eliminate unbounded memory growth.',
    rootCauseExtracted: 'Unversioned user cart cache keys generated without expiry duration filled 32GB RAM.',
    resolutionCaptured: 'Applied allkeys-lru dynamic eviction policy and pruned dead cart keys with background scan.',
    actionableFollowUps: [
      'Merge pull request adding mandatory default 7-day TTL fallback in Redis caching SDK',
      'Add alert when Redis memory utilization reaches 80%'
    ],
    capturedAt: '2026-09-17T15:30:00Z',
    capturedBy: 'Devon King',
    reviewedBy: 'Arjun Mehta',
    memoryEntryId: 'MEM-620',
    tags: ['Redis', 'Cache', 'OOM', 'TTL']
  },
  {
    id: 'LRN-505',
    sourceIncidentId: 'INC-0998',
    incidentTitle: 'Kafka Consumer Group Rebalance Loop During High Ingestion',
    service: 'Order Service',
    status: 'approved',
    keyLearning: 'Setting max.poll.interval.ms to 3x estimated maximum processing time prevents accidental consumer evictions during heavy order batches.',
    rootCauseExtracted: 'Extended JVM GC pauses exceeded default 30-second heartbeat check, triggering cascading consumer group rebalances.',
    resolutionCaptured: 'Tuned poll interval to 120s and adjusted JVM G1GC pause targets to 200ms.',
    actionableFollowUps: [
      'Standardize JVM GC arguments across all event processing daemon pods',
      'Add Grafana dashboard widget tracking Kafka consumer lag and rebalance events'
    ],
    capturedAt: '2026-09-13T08:12:00Z',
    capturedBy: 'Priya Sharma',
    reviewedBy: 'Elena Rostova',
    memoryEntryId: 'MEM-390',
    tags: ['Kafka', 'JVM', 'GC Pause', 'Order Processing']
  },
  {
    id: 'LRN-506',
    sourceIncidentId: 'INC-0985',
    incidentTitle: 'API Gateway WAF False Positives on GraphQL Mutations',
    service: 'API Gateway',
    status: 'pending_approval',
    keyLearning: 'Nested JSON payloads in GraphQL mutations triggered SQL injection regex rules due to raw character encoding mismatch. Need AST-aware WAF inspection.',
    rootCauseExtracted: 'Legacy regex WAF rule flagged valid JSON escape sequences as SQL escape attempts.',
    resolutionCaptured: 'Whitelisted specific GraphQL mutation paths and upgraded WAF inspection engine to schema-aware parsing.',
    actionableFollowUps: [
      'Perform security validation of GraphQL mutation schema validators',
      'Establish staging smoke tests executing full mutation payload suites against WAF'
    ],
    capturedAt: '2026-09-10T14:40:00Z',
    capturedBy: 'Sarah Chen',
    tags: ['Gateway', 'WAF', 'GraphQL', 'Security']
  },
  {
    id: 'LRN-507',
    sourceIncidentId: 'INC-0972',
    incidentTitle: 'FCM Push Notification Backlog on Flash Promotion Notification',
    service: 'Notification Service',
    status: 'pending_approval',
    keyLearning: 'Flash marketing campaigns must be rate-limited into chunked batches of 5,000 pushes/second to avoid throttling by upstream mobile notification vendors.',
    rootCauseExtracted: 'Marketing broadcast dispatched 1.2M push payloads concurrently, exhausting FCM HTTP/2 multiplexing limits.',
    resolutionCaptured: 'Enabled queue batching and delayed non-urgent notification categories.',
    actionableFollowUps: [
      'Build throttle controls directly into marketing campaign dispatch UI',
      'Implement multi-provider fallback priority matrix in notification dispatcher'
    ],
    capturedAt: '2026-09-06T19:05:00Z',
    capturedBy: 'Alex Wong',
    tags: ['Notifications', 'FCM', 'Rate Limiting', 'Batching']
  },
  {
    id: 'LRN-508',
    sourceIncidentId: 'INC-0960',
    incidentTitle: 'Inventory Allocation Race Condition During Parallel Checkouts',
    service: 'Inventory Service',
    status: 'approved',
    keyLearning: 'Row-level database locks for multi-item orders must be acquired in deterministic alphabetical SKU order to guarantee deadlock immunity.',
    rootCauseExtracted: 'Non-deterministic order of reservation calls created cyclical lock dependency between worker pods.',
    resolutionCaptured: 'Sorted SKU lock request arrays in order worker transaction decorator.',
    actionableFollowUps: [
      'Review all service repositories for multi-resource lock patterns',
      'Document deadlock prevention standards in organizational engineering playbook'
    ],
    capturedAt: '2026-08-31T20:10:00Z',
    capturedBy: 'Arjun Mehta',
    reviewedBy: 'Marcus Vance',
    memoryEntryId: 'MEM-260',
    tags: ['Inventory', 'Deadlock', 'Concurrency', 'PostgreSQL']
  },
  {
    id: 'LRN-509',
    sourceIncidentId: 'INC-0945',
    incidentTitle: 'CoreDNS UDP Conntrack Exhaustion on High Request Spikes',
    service: 'API Gateway',
    status: 'approved',
    keyLearning: 'Deploying NodeLocal DNSCache eliminates Linux kernel iptables connection tracking overhead for high-throughput cluster internal service discovery.',
    rootCauseExtracted: 'Ephemeral worker pods made 40,000 DNS queries/sec overloading standard cluster CoreDNS pods.',
    resolutionCaptured: 'Deployed NodeLocal DNSCache daemonset and scaled CoreDNS replicas.',
    actionableFollowUps: [
      'Enable NodeLocal DNSCache in all staging and production cluster Terraform configurations',
      'Verify Alpine image libc DNS search domain configuration'
    ],
    capturedAt: '2026-08-25T13:15:00Z',
    capturedBy: 'Devon King',
    reviewedBy: 'Arjun Mehta',
    memoryEntryId: 'MEM-210',
    tags: ['Kubernetes', 'DNS', 'CoreDNS', 'Networking']
  },
  {
    id: 'LRN-510',
    sourceIncidentId: 'INC-0915',
    incidentTitle: 'User Profile Microservice Neo4j Edge Desynchronization',
    service: 'User Service',
    status: 'pending_approval',
    keyLearning: 'Dual-write patterns across SQL and Graph databases must rely on transactional outbox patterns rather than synchronous double writes.',
    rootCauseExtracted: 'Network timeout during secondary write to Neo4j caused graph state to drift from relational database records.',
    resolutionCaptured: 'Reconciled missing graph nodes via script and transitioned service to Kafka transactional outbox.',
    actionableFollowUps: [
      'Implement Debezium CDC pipeline for transactional outbox consumption',
      'Schedule automated daily drift detection job'
    ],
    capturedAt: '2026-08-18T16:50:00Z',
    capturedBy: 'Priya Sharma',
    tags: ['User Service', 'Neo4j', 'Dual Write', 'Outbox Pattern']
  }
];
