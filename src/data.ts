import type { Service, LogEntry } from './types';

export const INITIAL_SERVICES: Service[] = [
  {
    id: 'frontend',
    name: 'GitHub Pages',
    shortName: 'FRONTEND',
    description: 'Static UI hosted via GitHub Pages — control plane interface',
    phase: 1,
    status: 'offline',
    dependencies: [],
    metrics: { region: 'CDN', type: 'Static', builds: 0 },
  },
  {
    id: 'api-gateway',
    name: 'API Gateway + Lambda',
    shortName: 'API GW',
    description: 'Serverless backend orchestration — HTTP API entry point',
    phase: 2,
    status: 'offline',
    dependencies: ['frontend'],
    metrics: { runtime: 'Node.js', timeout: '29s', memory: '128MB' },
  },
  {
    id: 'dynamodb',
    name: 'DynamoDB State Layer',
    shortName: 'DYNAMO',
    description: 'Distributed state machine — idempotency + lifecycle tracking',
    phase: 3,
    status: 'offline',
    dependencies: ['api-gateway'],
    metrics: { pk: 'service', mode: 'On-Demand', ttl: '15min' },
  },
  {
    id: 'oidc',
    name: 'GitHub OIDC → AWS',
    shortName: 'OIDC',
    description: 'Zero-secret federated identity — IAM trust policy',
    phase: 4,
    status: 'offline',
    dependencies: ['dynamodb'],
    metrics: { provider: 'GitHub', scope: 'repo+branch', secrets: 0 },
  },
  {
    id: 'terraform',
    name: 'Terraform IaC',
    shortName: 'TF IaC',
    description: 'Infrastructure as Code — remote state, module deployment',
    phase: 5,
    status: 'offline',
    dependencies: ['oidc'],
    metrics: { backend: 'S3+DDB', modules: 2, idempotent: 'yes' },
  },
  {
    id: 'teardown',
    name: 'Auto-Teardown Engine',
    shortName: 'TEARDOWN',
    description: 'TTL-based lifecycle cleanup — cost-controlled ephemeral infra',
    phase: 6,
    status: 'offline',
    dependencies: ['terraform'],
    metrics: { ttl: '15min', trigger: 'Lambda/GHA', orphans: 0 },
  },
  {
    id: 'integration',
    name: 'Frontend Integration',
    shortName: 'INTEGR.',
    description: 'UI ↔ API binding — polling, auth, state sync',
    phase: 7,
    status: 'offline',
    dependencies: ['teardown', 'frontend'],
    metrics: { auth: 'JWT/Cognito', poll: '5s', ws: 'planned' },
  },
];

export const SYSTEM_BOOT_LOGS: LogEntry[] = [
  {
    id: 'boot-0',
    timestamp: new Date().toISOString(),
    level: 'system',
    message: '╔═══════════════════════════════════════════════╗',
  },
  {
    id: 'boot-1',
    timestamp: new Date().toISOString(),
    level: 'system',
    message: '║ CTRL-PLANE v1.0.0 — SERVERLESS CONTROL UI ║',
  },
  {
    id: 'boot-2',
    timestamp: new Date().toISOString(),
    level: 'system',
    message: '╚═══════════════════════════════════════════════╝',
  },
  {
    id: 'boot-3',
    timestamp: new Date().toISOString(),
    level: 'info',
    message: 'System initialized. All services OFFLINE.',
  },
  {
    id: 'boot-4',
    timestamp: new Date().toISOString(),
    level: 'info',
    message: 'Type `help` for available commands.',
  },
];

export const DEPLOY_SEQUENCES: Record<string, string[][]> = {
  frontend: [
    ['info', 'Initializing Phase 1 — GitHub Pages...'],
    ['info', 'Creating repository scaffold...'],
    ['info', 'Building Vite + React bundle...'],
    ['success', 'Build complete: dist/ (142kb gzipped)'],
    ['info', 'Pushing to gh-pages branch...'],
    ['info', 'Waiting for CDN propagation...'],
    ['success', '✓ GitHub Pages ONLINE — https://org.github.io/ctrl-plane'],
  ],
  'api-gateway': [
    ['info', 'Initializing Phase 2 — API Gateway + Lambda...'],
    ['info', 'Creating Lambda function (Node.js 20.x)...'],
    ['info', 'Packaging handler bundle...'],
    ['info', 'Uploading to S3 staging bucket...'],
    ['success', 'Lambda function deployed: ctrl-plane-orchestrator'],
    ['info', 'Creating HTTP API in API Gateway...'],
    ['info', 'Configuring routes: POST /deploy, POST /destroy, GET /status'],
    ['info', 'Enabling CORS headers for GitHub Pages origin...'],
    ['success', '✓ API Gateway ONLINE — https://api.execute-api.us-east-1.amazonaws.com'],
  ],
  dynamodb: [
    ['info', 'Initializing Phase 3 — DynamoDB State Layer...'],
    ['info', 'Creating table: ctrl-plane-state'],
    ['info', 'Partition key: service (String)'],
    ['info', 'Configuring TTL attribute: expiresAt'],
    ['info', 'Setting capacity mode: PAY_PER_REQUEST'],
    ['success', 'Table created. Writing initial state record...'],
    ['info', 'State: { service: "default", status: "STOPPED" }'],
    ['success', '✓ DynamoDB State Layer ONLINE'],
  ],
  oidc: [
    ['info', 'Initializing Phase 4 — GitHub OIDC → AWS...'],
    ['warn', 'Removing static AWS_ACCESS_KEY_ID from secrets...'],
    ['warn', 'Removing static AWS_SECRET_ACCESS_KEY from secrets...'],
    ['info', 'Creating AWS OIDC Identity Provider...'],
    ['info', 'Provider: token.actions.githubusercontent.com'],
    ['info', 'Creating IAM Role: GitHubActionsRole'],
    ['info', 'Attaching trust policy (repo + branch scoped)...'],
    ['success', 'Static secrets eliminated — zero-secret auth active'],
    ['success', '✓ GitHub OIDC ONLINE — Assuming role via STS'],
  ],
  terraform: [
    ['info', 'Initializing Phase 5 — Terraform IaC...'],
    ['info', 'terraform init — configuring S3 backend...'],
    ['info', 'DynamoDB lock table: ctrl-plane-tf-lock'],
    ['info', 'Loading modules: lambda/, api-gateway/'],
    ['info', 'terraform plan — analyzing 14 resources...'],
    ['info', 'Plan: 14 to add, 0 to change, 0 to destroy'],
    ['info', 'terraform apply -auto-approve'],
    ['success', 'Apply complete! Resources: 14 added, 0 changed, 0 destroyed'],
    ['success', '✓ Terraform IaC ONLINE — Hello World API live'],
  ],
  teardown: [
    ['info', 'Initializing Phase 6 — Auto-Teardown Engine...'],
    ['info', 'Adding TTL timestamp to DynamoDB record...'],
    ['info', 'TTL set: +15 minutes from deployment'],
    ['info', 'Configuring EventBridge rule for Lambda scheduler...'],
    ['info', 'Teardown workflow: .github/workflows/destroy.yml'],
    ['success', 'TTL watchdog active — monitoring deployment lifecycle'],
    ['success', '✓ Auto-Teardown Engine ONLINE'],
  ],
  integration: [
    ['info', 'Initializing Phase 7 — Frontend Integration...'],
    ['info', 'Injecting API_BASE_URL into build environment...'],
    ['info', 'Wiring Deploy button → POST /deploy'],
    ['info', 'Wiring Destroy button → POST /destroy'],
    ['info', 'Starting status polling loop (5s interval)...'],
    ['info', 'Configuring unauthorized user redirect...'],
    ['success', 'UI state synchronized with backend'],
    ['success', '✓ Frontend Integration ONLINE — System fully operational'],
  ],
};

export const HELP_TEXT = `
CTRL-PLANE CLI — Available Commands:

  SYSTEM
    status              Show current system state
    help                Show this help text
    clear               Clear terminal output
    version             Show system version

  DEPLOYMENT  
    deploy              Deploy all phases sequentially
    deploy <phase>      Deploy specific phase (1-7 or name)
    destroy             Tear down all infrastructure
    destroy <phase>     Destroy specific phase

  MONITORING
    logs                Stream all service logs
    logs <service>      Filter logs by service name
    health              Run health checks on all services
    metrics             Show service metrics dashboard

  PHASE NAMES
    frontend | api | dynamo | oidc | terraform | teardown | integration

  EXAMPLES
    deploy frontend     Boot Phase 1 only
    deploy api          Boot Phase 2 (requires Phase 1)
    health              Run full stack health check
    destroy             Initiate graceful teardown
`.trim();
