export type ServiceStatus = 'offline' | 'pending' | 'online' | 'error' | 'stopping';

export type PhaseId =
  | 'frontend'
  | 'api-gateway'
  | 'dynamodb'
  | 'oidc'
  | 'terraform'
  | 'teardown'
  | 'integration';

export interface Service {
  id: PhaseId;
  name: string;
  shortName: string;
  description: string;
  phase: number;
  status: ServiceStatus;
  uptime?: string;
  latency?: number;
  dependencies: PhaseId[];
  metrics?: Record<string, string | number>;
  learningObjective?: string;
  whatIsDeployed?: string;
}

export interface LogEntry {
  id: string;
  timestamp: string;
  level: 'info' | 'warn' | 'error' | 'success' | 'system' | 'cmd';
  message: string;
  service?: PhaseId;
}

export interface CommandSuggestion {
  command: string;
  description: string;
  requiresPhase?: PhaseId[];
  requiresStatus?: ServiceStatus;
}

export interface SystemState {
  deploymentState: 'idle' | 'deploying' | 'running' | 'tearing-down' | 'error';
  activePhase: number;
  currentLearnPhase: number;
  services: Service[];
  logs: LogEntry[];
  consoleInput: string;
  commandHistory: string[];
  historyIndex: number;
}
