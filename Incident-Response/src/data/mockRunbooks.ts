import { Runbook } from '../types';

export const INITIAL_RUNBOOKS: Runbook[] = [
  {
    id: 'RB-021',
    title: 'Database Connection Pool Recovery & Worker Scale',
    service: 'Payment API',
    category: 'Database',
    successRate: 94,
    lastUsed: '10 min ago',
    lastUpdated: '2026-09-15',
    executionCount: 142,
    purpose: 'Rapidly mitigate connection pool exhaustion during peak transaction loads across payment microservices.',
    whenToUse: 'When Payment API latency spikes above 800ms, checkout HTTP 504 errors rise, or HikariCP pool shows zero idle connections.',
    prerequisites: [
      'Kubectl access to production payment cluster',
      'Database admin credentials in AWS Secrets Manager',
      'Read access to PgBouncer / RDS telemetry metrics'
    ],
    steps: [
      {
        stepNumber: 1,
        title: 'Check database connection usage & active client threads',
        command: 'kubectl logs -l app=payment-api --tail=100 | grep -i "HikariPool-1 - Connection is not available"',
        instruction: 'Verify if active threads exceed maximum pool size and identify blocking queries.',
        isAutomated: true,
        expectedResult: 'Returns HikariPool starvation error stack trace confirming pool capacity limits.'
      },
      {
        stepNumber: 2,
        title: 'Verify PostgreSQL connection state & active locks',
        command: 'psql $DATABASE_URL -c "SELECT count(*), state FROM pg_stat_activity GROUP BY state;"',
        instruction: 'Inspect whether connections are stuck in idle-in-transaction or active locks.',
        isAutomated: true,
        expectedResult: 'Shows > 95% connections in active or idle-in-transaction state.'
      },
      {
        stepNumber: 3,
        title: 'Dynamically scale connection pool capacity to 100 via ConfigMap',
        command: 'kubectl patch configmap payment-config -p \'{"data":{"DB_POOL_MAX_SIZE":"100"}}\'',
        instruction: 'Elevate maximum pool size from 50 to 100 connections per replica.',
        isAutomated: true,
        expectedResult: 'ConfigMap updated successfully.'
      },
      {
        stepNumber: 4,
        title: 'Trigger rolling restart of affected payment workers',
        command: 'kubectl rollout restart deployment/payment-api -n production',
        instruction: 'Gracefully recycle worker pods to establish fresh connection pools with new headroom.',
        isAutomated: true,
        expectedResult: 'deployment.apps/payment-api restarted successfully.'
      },
      {
        stepNumber: 5,
        title: 'Monitor checkout latency & pool utilization metrics',
        command: 'watch -n 5 "curl -s http://internal-metrics.ops/payment-api/pool-health"',
        instruction: 'Observe p99 response times and ensure pool waiting thread count drops to 0.',
        isAutomated: false,
        expectedResult: 'p99 latency drops below 120ms within 180 seconds.'
      },
      {
        stepNumber: 6,
        title: 'Confirm end-to-end payment gateway transaction success',
        command: 'curl -X POST https://api.recallops.ai/internal/synthetic/checkout-test',
        instruction: 'Run synthetic end-to-end checkout transaction and verify HTTP 200.',
        isAutomated: true,
        expectedResult: 'Status 200 OK with transaction ID and response time < 95ms.'
      }
    ],
    expectedResult: 'Zero pool timeout exceptions, Payment API p99 latency normalized to < 110ms, transaction success rate 99.98%.',
    rollbackProcedure: 'Revert ConfigMap DB_POOL_MAX_SIZE back to 50: `kubectl patch configmap payment-config -p \'{"data":{"DB_POOL_MAX_SIZE":"50"}}\'` and execute rolling restart.',
    relatedIncidents: ['INC-1042', 'INC-0871', 'INC-0612', 'INC-0430']
  },
  {
    id: 'RB-014',
    title: 'OAuth JWKS Token Signing Key Invalidation & Cache Flush',
    service: 'Authentication',
    category: 'Authentication',
    successRate: 98,
    lastUsed: 'Yesterday',
    lastUpdated: '2026-09-10',
    executionCount: 89,
    purpose: 'Resolve token validation failures caused by stale JWKS public keys during rotated auth certificates.',
    whenToUse: 'When HTTP 401 Unauthorized spikes globally across user sessions after scheduled key rotation.',
    prerequisites: ['KMS Key Management IAM role', 'Access to Redis Auth Cluster'],
    steps: [
      {
        stepNumber: 1,
        title: 'Verify JWKS endpoint responds with current key ID',
        command: 'curl -s https://auth.recallops.ai/.well-known/jwks.json | jq .keys[].kid',
        instruction: 'Compare active key ID on JWKS with public certificate ID in AWS KMS.',
        isAutomated: true,
        expectedResult: 'Prints active KID matching KMS key.'
      },
      {
        stepNumber: 2,
        title: 'Flush stale Redis JWKS cache entries across edge proxies',
        command: 'redis-cli -h auth-cache.internal DEL jwks_cache_keys_v2',
        instruction: 'Evict local JWKS cache so gateway instances immediately fetch newly rotated public keys.',
        isAutomated: true,
        expectedResult: 'Returns (integer) 1.'
      },
      {
        stepNumber: 3,
        title: 'Verify token verification success with test bearer token',
        command: 'curl -H "Authorization: Bearer $TEST_TOKEN" https://api.recallops.ai/v1/user/me',
        instruction: 'Check that valid tokens are accepted without signature mismatch errors.',
        isAutomated: true,
        expectedResult: 'HTTP 200 OK with valid user claims payload.'
      }
    ],
    expectedResult: 'Global 401 error rate returns to normal baseline (<0.01%).',
    rollbackProcedure: 'Point edge proxies back to secondary backup JWKS endpoint via Envoy dynamic routing.',
    relatedIncidents: ['INC-0995', 'INC-0740']
  },
  {
    id: 'RB-032',
    title: 'PostgreSQL Read-Replica Lag Mitigation & Query Reroute',
    service: 'Database (PostgreSQL)',
    category: 'Database',
    successRate: 92,
    lastUsed: '3 days ago',
    lastUpdated: '2026-08-28',
    executionCount: 118,
    purpose: 'Mitigate replication lag spikes on primary replica nodes and reroute analytics workloads.',
    whenToUse: 'When replica lag exceeds 45 seconds or read-heavy endpoints return stale state.',
    prerequisites: ['RDS Aurora cluster management permissions', 'PgBouncer routing access'],
    steps: [
      {
        stepNumber: 1,
        title: 'Measure current replication lag across all read replicas',
        command: 'psql -h db-replica-1 -c "SELECT pg_last_wal_replay_lsn(), pg_last_wal_receive_lsn(), now() - pg_last_xact_replay_timestamp() AS lag;"',
        instruction: 'Identify which specific reader instance is bottlenecked.',
        isAutomated: true,
        expectedResult: 'Outputs lag duration in seconds.'
      },
      {
        stepNumber: 2,
        title: 'Temporarily drain analytical and bulk queries from replica',
        command: 'kubectl patch deployment/analytics-worker -p \'{"spec":{"replicas":0}}\'',
        instruction: 'Pause non-critical background query jobs to free I/O capacity on database.',
        isAutomated: true,
        expectedResult: 'Analytics worker scaled down.'
      },
      {
        stepNumber: 3,
        title: 'Verify WAL replay throughput catching up',
        command: 'aws rds describe-db-instances --query "DBInstances[?DBInstanceIdentifier==\'prod-replica-1\'].StatusInfos"',
        instruction: 'Monitor replication lag until it falls below 500ms.',
        isAutomated: true,
        expectedResult: 'Lag drops below 500ms.'
      }
    ],
    expectedResult: 'Replication lag under 300ms, read queries served with consistent data.',
    rollbackProcedure: 'Re-enable analytical worker replicas once database WAL replay is in sync.',
    relatedIncidents: ['INC-0920', 'INC-0810']
  },
  {
    id: 'RB-008',
    title: 'API Gateway Rate-Limit & DDoS Shield Activation',
    service: 'API Gateway',
    category: 'Networking',
    successRate: 96,
    lastUsed: '5 days ago',
    lastUpdated: '2026-08-14',
    executionCount: 65,
    purpose: 'Defend upstream microservices from runaway crawler traffic or targeted Layer 7 volumetric attacks.',
    whenToUse: 'When API Gateway 502/503 rates spike due to client IP bursts exceeding 10,000 req/sec.',
    prerequisites: ['Cloudflare / CloudFront security management', 'WAF admin access'],
    steps: [
      {
        stepNumber: 1,
        title: 'Identify top offending IP ranges and user agent strings',
        command: 'aws wafv2 get-sampled-requests --web-acl-arn $WAF_ARN --rule-metric-name HighVolumeRule',
        instruction: 'Extract anomalous IP subnets or spoofed user agents.',
        isAutomated: true,
        expectedResult: 'Identifies abusive ASN or IP blocks.'
      },
      {
        stepNumber: 2,
        title: 'Apply adaptive IP rate-limiting rule to WAF',
        command: 'aws wafv2 update-ip-set --name BlockedAbuseIPs --addresses 198.51.100.0/24',
        instruction: 'Drop offending traffic at edge CDN layer before hitting origin services.',
        isAutomated: true,
        expectedResult: 'Edge WAF rule updated with immediate propagation.'
      },
      {
        stepNumber: 3,
        title: 'Verify origin upstream throughput drops to baseline',
        command: 'curl -s https://api.recallops.ai/healthz -w "Status: %{http_code} Time: %{time_total}s\n"',
        instruction: 'Ensure legitimate client requests return HTTP 200 with normal latency.',
        isAutomated: true,
        expectedResult: 'Status 200 Time < 0.045s.'
      }
    ],
    expectedResult: 'Unwanted request volume eliminated at edge, API Gateway CPU drops from 95% to 28%.',
    rollbackProcedure: 'Remove CIDR ranges from WAF BlockedAbuseIPs list.',
    relatedIncidents: ['INC-0955', 'INC-0714']
  },
  {
    id: 'RB-045',
    title: 'Redis Cluster Memory Eviction Policy & Node Failover',
    service: 'Cache Layer (Redis)',
    category: 'Performance',
    successRate: 90,
    lastUsed: '1 week ago',
    lastUpdated: '2026-08-01',
    executionCount: 76,
    purpose: 'Mitigate OOM errors on Redis caching tier when keys lack TTL and memory reaches maxmemory limit.',
    whenToUse: 'When Redis returns `OOM command not allowed` or cache write latencies spike above 100ms.',
    prerequisites: ['AWS ElastiCache / Redis Cluster CLI access'],
    steps: [
      {
        stepNumber: 1,
        title: 'Check Redis memory usage and eviction rate',
        command: 'redis-cli -h cache.internal INFO memory | grep -E "used_memory_human|maxmemory_human|evicted_keys"',
        instruction: 'Inspect current memory consumption against configured limits.',
        isAutomated: true,
        expectedResult: 'Shows memory usage at 99%+ of limit.'
      },
      {
        stepNumber: 2,
        title: 'Switch eviction policy to volatile-lru dynamically',
        command: 'redis-cli -h cache.internal CONFIG SET maxmemory-policy allkeys-lru',
        instruction: 'Allow Redis to automatically evict least recently used items under memory pressure.',
        isAutomated: true,
        expectedResult: 'Returns OK.'
      },
      {
        stepNumber: 3,
        title: 'Run emergency cache compaction script for expired sessions',
        command: 'redis-cli -h cache.internal --scan --pattern "temp_session:*" | head -n 50000 | xargs redis-cli -h cache.internal UNLINK',
        instruction: 'Asynchronously delete un-expired transient session blobs without blocking event loop.',
        isAutomated: true,
        expectedResult: 'Frees 35% memory within 40 seconds.'
      }
    ],
    expectedResult: 'Redis memory utilization stabilized at 65%, no OOM exceptions.',
    rollbackProcedure: 'Restore previous maxmemory-policy configuration.',
    relatedIncidents: ['INC-0890', 'INC-0620']
  },
  {
    id: 'RB-019',
    title: 'Order Processing Queue Dead-Letter Drain & Backoff',
    service: 'Order Service',
    category: 'Infrastructure',
    successRate: 95,
    lastUsed: '2 weeks ago',
    lastUpdated: '2026-07-22',
    executionCount: 104,
    purpose: 'Process poisoned messages stuck in SQS Dead Letter Queue without halting fresh checkout messages.',
    whenToUse: 'When Order DLQ queue depth exceeds 500 items or unhandled JSON schema validation errors occur.',
    prerequisites: ['SQS queue administrative access', 'Order worker logs access'],
    steps: [
      {
        stepNumber: 1,
        title: 'Inspect DLQ error payload schema',
        command: 'aws sqs receive-message --queue-url $ORDER_DLQ_URL --max-number-of-messages 5',
        instruction: 'Identify which unexpected field or null value triggered worker deserialization crashes.',
        isAutomated: true,
        expectedResult: 'Reveals payload with invalid currency code or missing tax object.'
      },
      {
        stepNumber: 2,
        title: 'Deploy hotfix patch to order consumer for schema fallback',
        command: 'kubectl set image deployment/order-consumer order-consumer=registry.recallops.ai/order-consumer:hotfix-schema-v2',
        instruction: 'Deploy consumer update that gracefully defaults missing optional attributes.',
        isAutomated: true,
        expectedResult: 'deployment updated successfully.'
      },
      {
        stepNumber: 3,
        title: 'Redrive DLQ messages back to main processing queue',
        command: 'aws sqs start-message-move-task --source-arn $DLQ_ARN --destination-arn $MAIN_QUEUE_ARN',
        instruction: 'Initiate managed redrive of quarantined orders.',
        isAutomated: true,
        expectedResult: 'Move task started; DLQ count decreases to zero.'
      }
    ],
    expectedResult: 'All quarantined orders successfully reprocessed, DLQ depth returns to 0.',
    rollbackProcedure: 'Stop message move task and inspect remaining unprocessable messages manually.',
    relatedIncidents: ['INC-0932', 'INC-0551']
  },
  {
    id: 'RB-060',
    title: 'Push Notification Provider Fallback & Circuit Breaker',
    service: 'Notification Service',
    category: 'Infrastructure',
    successRate: 97,
    lastUsed: '1 month ago',
    lastUpdated: '2026-07-15',
    executionCount: 52,
    purpose: 'Automatically switch push delivery gateway from primary vendor (FCM) to secondary vendor (APNs/Twilio).',
    whenToUse: 'When primary push notification upstream returns 5xx error rate > 20% or latency exceeds 4000ms.',
    prerequisites: ['Envoy dynamic routing permissions', 'Twilio and FCM active API tokens'],
    steps: [
      {
        stepNumber: 1,
        title: 'Check external provider status and response times',
        command: 'curl -I https://fcm.googleapis.com/fcm/send',
        instruction: 'Verify external connectivity and SSL handshake latency.',
        isAutomated: true,
        expectedResult: 'Identifies upstream timeout or gateway error.'
      },
      {
        stepNumber: 2,
        title: 'Trigger circuit breaker to redirect traffic to secondary provider',
        command: 'curl -X POST http://notification-service.internal:8080/admin/circuit-breaker/provider -d \'{"active_provider":"secondary_twilio"}\'',
        instruction: 'Instruct notification dispatchers to route outbound SMS/Push via secondary pipe.',
        isAutomated: true,
        expectedResult: 'Returns HTTP 200 {"status":"switched","provider":"secondary_twilio"}.'
      },
      {
        stepNumber: 3,
        title: 'Verify dispatch latency and queue recovery',
        command: 'curl http://notification-service.internal:8080/metrics | grep notification_delivery_success_rate',
        instruction: 'Confirm delivery rate rises back above 99.5%.',
        isAutomated: true,
        expectedResult: 'Delivery success rate >= 0.995.'
      }
    ],
    expectedResult: 'Notification backlog clears, delivery delivery time drops to < 3 seconds.',
    rollbackProcedure: 'Switch active_provider back to primary once FCM confirms recovery.',
    relatedIncidents: ['INC-0790', 'INC-0412']
  },
  {
    id: 'RB-077',
    title: 'User Profile Cache Invalidation & Neo4j Graph Sync',
    service: 'User Service',
    category: 'Performance',
    successRate: 93,
    lastUsed: '3 weeks ago',
    lastUpdated: '2026-06-30',
    executionCount: 61,
    purpose: 'Repair desynchronized user relationship graphs and profile metadata caches.',
    whenToUse: 'When users report privacy or friendship status discrepancies after bulk permissions update.',
    prerequisites: ['Neo4j Cypher shell access', 'User Service admin token'],
    steps: [
      {
        stepNumber: 1,
        title: 'Identify out-of-sync tenant partitions',
        command: 'python3 /scripts/detect_graph_drift.py --tenant-all',
        instruction: 'Scan edge indexes between Postgres SQL and Neo4j nodes.',
        isAutomated: true,
        expectedResult: 'Generates list of drifted user IDs.'
      },
      {
        stepNumber: 2,
        title: 'Run idempotent incremental sync job',
        command: 'kubectl create job --from=cronjob/user-graph-sync emergency-sync-01',
        instruction: 'Queue targeted batch sync for the affected partitions.',
        isAutomated: true,
        expectedResult: 'Job emergency-sync-01 created and running.'
      }
    ],
    expectedResult: 'Zero graph state drift detected, user permission checks consistent.',
    rollbackProcedure: 'Revert graph changes using snapshot backup from S3 bucket `db-backups-user-graph`.',
    relatedIncidents: ['INC-0845']
  },
  {
    id: 'RB-088',
    title: 'Kubernetes Pod Memory Leak Emergency Pod Eviction',
    service: 'Payment API',
    category: 'Infrastructure',
    successRate: 91,
    lastUsed: '1 month ago',
    lastUpdated: '2026-06-12',
    executionCount: 88,
    purpose: 'Safely drain and recycle microservice pods suffering from slow C++ native memory leaks.',
    whenToUse: 'When pod memory climbs monotonically toward cgroup OOMKill threshold without garbage collection relief.',
    prerequisites: ['Kubernetes cluster operator permissions'],
    steps: [
      {
        stepNumber: 1,
        title: 'Identify pods near OOM threshold',
        command: 'kubectl top pods -l app=payment-api | awk \'$3 > 1800 {print $1}\'',
        instruction: 'Filter pods consuming greater than 90% of memory limit.',
        isAutomated: true,
        expectedResult: 'Lists leaking pod instances.'
      },
      {
        stepNumber: 2,
        title: 'Cordon and graceful delete leaking pods sequentially',
        command: 'kubectl delete pod $LEAKING_POD --grace-period=30',
        instruction: 'Allow current in-flight HTTP requests to finish before killing container.',
        isAutomated: true,
        expectedResult: 'Pod terminated, replica immediately scheduled.'
      }
    ],
    expectedResult: 'Memory consumption reset to baseline 450MB per pod, zero dropped transactions.',
    rollbackProcedure: 'Increase pod memory limits in deployment spec if workload requirements have increased.',
    relatedIncidents: ['INC-0733', 'INC-0519']
  },
  {
    id: 'RB-102',
    title: 'Cross-Region DNS Failover & Traffic Shifting',
    service: 'API Gateway',
    category: 'Networking',
    successRate: 99,
    lastUsed: '2 months ago',
    lastUpdated: '2026-05-19',
    executionCount: 37,
    purpose: 'Shift 100% of global traffic away from an impaired primary cloud region (us-east-1) to secondary (us-west-2).',
    whenToUse: 'When major cloud provider infrastructure incident occurs affecting multiple availability zones.',
    prerequisites: ['Route 53 ARC Routing Control credentials', 'Global Load Balancer access'],
    steps: [
      {
        stepNumber: 1,
        title: 'Assess health status of standby secondary region',
        command: 'curl -s https://us-west-2.api.recallops.ai/healthz | jq .',
        instruction: 'Confirm secondary region infrastructure is warm and fully operational.',
        isAutomated: true,
        expectedResult: 'Status 200 OK with all downstream dependencies green.'
      },
      {
        stepNumber: 2,
        title: 'Trigger Route 53 ARC routing control failover',
        command: 'aws route53-recovery-control-config update-routing-control-states --routing-control-states-entries "[{\"RoutingControlArn\":\"$PRIMARY_ARN\",\"RoutingControlState\":\"Off\"},{\"RoutingControlArn\":\"$STANDBY_ARN\",\"RoutingControlState\":\"On\"}]"',
        instruction: 'Flip Route 53 DNS ARC routing control switch.',
        isAutomated: true,
        expectedResult: 'DNS routing control state updated.'
      },
      {
        stepNumber: 3,
        title: 'Verify global ingress traffic settles on secondary region',
        command: 'watch -n 5 "aws cloudwatch get-metric-data --metric-data-queries file://queries.json"',
        instruction: 'Confirm us-west-2 takes 100% of ingress queries with 0% error rate.',
        isAutomated: false,
        expectedResult: 'us-west-2 ingress request count scales gracefully.'
      }
    ],
    expectedResult: 'Traffic seamlessly redirected with < 15 seconds of edge DNS propagation delay.',
    rollbackProcedure: 'Re-enable primary routing control once primary AWS region confirms full recovery.',
    relatedIncidents: ['INC-0650']
  }
];
