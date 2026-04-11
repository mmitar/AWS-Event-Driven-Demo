import type { Service, LogEntry } from './types';

export const COURSE_TITLE = 'AWS Event-Driven Demo';
export const COURSE_SUBTITLE = 'A hands-on walkthrough of serverless architecture on AWS — build, deploy, and tear down a real event-driven system phase by phase.';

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
    learningObjective: 'Understand static hosting, CDN delivery, and how a browser-based control plane communicates with a serverless backend.',
    whatIsDeployed: 'A Vite + React SPA pushed to the gh-pages branch. GitHub Actions builds and publishes on every push. No server required.',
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
    learningObjective: 'Learn how HTTP API Gateway routes requests to Lambda functions and how CORS is configured for browser-to-cloud communication.',
    whatIsDeployed: 'An AWS HTTP API with three routes (POST /deploy, POST /destroy, GET /status) each backed by a Node.js Lambda function.',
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
    learningObjective: 'Understand NoSQL state management, idempotency patterns, and how DynamoDB TTL enables automatic resource cleanup.',
    whatIsDeployed: 'A DynamoDB table with partition key "service", tracking status transitions: STOPPED → STARTING → RUNNING → STOPPING.',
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
    learningObjective: 'Eliminate long-lived AWS credentials entirely using OpenID Connect federation between GitHub Actions and AWS IAM.',
    whatIsDeployed: 'An AWS OIDC Identity Provider + scoped IAM Role. GitHub Actions assumes the role via STS — no secrets stored anywhere.',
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
    learningObjective: 'Write declarative infrastructure, manage remote state safely, and deploy idempotently via GitHub Actions CI/CD.',
    whatIsDeployed: 'Terraform modules for Lambda + API Gateway, S3 backend for state, DynamoDB lock table. Triggered by GitHub Actions on push.',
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
    learningObjective: 'Design cost-aware infrastructure with automatic expiry — a critical pattern for demo, dev, and ephemeral environments.',
    whatIsDeployed: 'An EventBridge scheduled rule that fires a destroy Lambda after TTL expires, plus a GitHub Actions destroy.yml workflow.',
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
    learningObjective: 'Wire a static frontend to a live serverless backend: inject API URLs at build time, handle auth flows, and poll for state.',
    whatIsDeployed: 'Environment variables injected via GitHub Actions, Fetch API calls to API Gateway, 5s polling loop, Cognito JWT auth (optional).',
  },
];

export const SYSTEM_BOOT_LOGS: LogEntry[] = [
  {
    id: 'boot-0',
    timestamp: new Date().toISOString(),
    level: 'system',
    message: '╔══════════════════════════════════════════════╗',
  },
  {
    id: 'boot-1',
    timestamp: new Date().toISOString(),
    level: 'system',
    message: '║   AWS Event-Driven Demo  —  Learning Mode    ║',
  },
  {
    id: 'boot-2',
    timestamp: new Date().toISOString(),
    level: 'system',
    message: '╚══════════════════════════════════════════════╝',
  },
  {
    id: 'boot-3',
    timestamp: new Date().toISOString(),
    level: 'info',
    message: 'All 7 phases ready. Start with Phase 1 or type help.',
  },
];

export const DEPLOY_SEQUENCES: Record<string, string[][]> = {
  frontend: [
    ['info',    'Phase 1 — GitHub Pages'],
    ['info',    'Creating repository scaffold...'],
    ['info',    'Building Vite + React bundle...'],
    ['success', 'Build complete: dist/ (142kb gzipped)'],
    ['info',    'Pushing to gh-pages branch...'],
    ['success', '✓ GitHub Pages ONLINE — https://org.github.io/ctrl-plane'],
  ],
  'api-gateway': [
    ['info',    'Phase 2 — API Gateway + Lambda'],
    ['info',    'Creating Lambda function (Node.js 20.x)...'],
    ['info',    'Configuring routes: POST /deploy  POST /destroy  GET /status'],
    ['info',    'Enabling CORS for GitHub Pages origin...'],
    ['success', 'Lambda deployed: ctrl-plane-orchestrator'],
    ['success', '✓ API Gateway ONLINE — https://api.execute-api.us-east-1.amazonaws.com'],
  ],
  dynamodb: [
    ['info',    'Phase 3 — DynamoDB State Layer'],
    ['info',    'Creating table: ctrl-plane-state  PK: service'],
    ['info',    'Configuring TTL attribute: expiresAt'],
    ['info',    'Capacity mode: PAY_PER_REQUEST'],
    ['success', 'Initial record: { service: "default", status: "STOPPED" }'],
    ['success', '✓ DynamoDB ONLINE'],
  ],
  oidc: [
    ['info',    'Phase 4 — GitHub OIDC → AWS'],
    ['warn',    'Removing AWS_ACCESS_KEY_ID from secrets...'],
    ['warn',    'Removing AWS_SECRET_ACCESS_KEY from secrets...'],
    ['info',    'Creating OIDC provider: token.actions.githubusercontent.com'],
    ['info',    'Creating IAM Role: GitHubActionsRole (repo+branch scoped)'],
    ['success', 'Zero static credentials — STS assume-role active'],
    ['success', '✓ GitHub OIDC ONLINE'],
  ],
  terraform: [
    ['info',    'Phase 5 — Terraform IaC'],
    ['info',    'terraform init  —  configuring S3 backend + DDB lock table'],
    ['info',    'terraform plan  —  14 resources to add'],
    ['info',    'terraform apply -auto-approve'],
    ['success', 'Apply complete: 14 added, 0 changed, 0 destroyed'],
    ['success', '✓ Terraform IaC ONLINE'],
  ],
  teardown: [
    ['info',    'Phase 6 — Auto-Teardown Engine'],
    ['info',    'Writing TTL timestamp to DynamoDB record...'],
    ['info',    'TTL: +15 minutes from now'],
    ['info',    'EventBridge rule → destroy Lambda scheduled'],
    ['success', 'TTL watchdog active'],
    ['success', '✓ Auto-Teardown ONLINE'],
  ],
  integration: [
    ['info',    'Phase 7 — Frontend Integration'],
    ['info',    'Injecting VITE_API_BASE_URL into build environment...'],
    ['info',    'Wiring buttons → POST /deploy  POST /destroy'],
    ['info',    'Starting status poll (5s interval)...'],
    ['success', 'UI state synced with backend'],
    ['success', '✓ Frontend Integration ONLINE — all systems operational'],
  ],
};

export const HELP_TEXT = `CTRL-PLANE CLI  —  Available Commands

  SYSTEM
    status     Show current system state
    help       Show this help
    clear      Clear terminal
    version    Show version

  NAVIGATION
    next       Advance to next phase
    prev       Go back one phase
    goto <n>   Jump to phase number (1-7)

  DEPLOYMENT
    deploy           Deploy all phases
    deploy <phase>   Deploy one phase
    destroy          Tear down everything
    destroy <phase>  Destroy one phase

  MONITORING
    health     Health check all services
    metrics    Show service metrics
    logs       Recent log entries
    logs <svc> Filter by service name

  PHASE NAMES
    frontend  api  dynamo  oidc
    terraform  teardown  integration

  EXAMPLES
    deploy frontend   Boot Phase 1
    goto 3            Jump to Phase 3
    health            Run health checks`;
