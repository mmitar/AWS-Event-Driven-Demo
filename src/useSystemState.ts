import { useState, useCallback, useRef } from 'react';
import type { Service, LogEntry, PhaseId, ServiceStatus } from './types';
import { INITIAL_SERVICES, SYSTEM_BOOT_LOGS, DEPLOY_SEQUENCES, HELP_TEXT } from './data';

const generateId = () => Math.random().toString(36).substr(2, 9);

function formatTime(): string {
  return new Date().toISOString().replace('T', ' ').substr(0, 19);
}

const PHASE_NAME_MAP: Record<string, PhaseId> = {
  frontend: 'frontend',
  api: 'api-gateway',
  'api-gateway': 'api-gateway',
  dynamo: 'dynamodb',
  dynamodb: 'dynamodb',
  oidc: 'oidc',
  terraform: 'terraform',
  tf: 'terraform',
  teardown: 'teardown',
  integration: 'integration',
  integr: 'integration',
};

export function useSystemState() {
  const [services, setServices] = useState<Service[]>(INITIAL_SERVICES);
  const [logs, setLogs] = useState<LogEntry[]>(SYSTEM_BOOT_LOGS);
  const [deploymentState, setDeploymentState] = useState<'idle' | 'deploying' | 'running' | 'tearing-down' | 'error'>('idle');
  const [activePhase, setActivePhase] = useState<number>(0);
  const [currentLearnPhase, setCurrentLearnPhase] = useState<number>(1);
  const [commandHistory, setCommandHistory] = useState<string[]>([]);
  const [historyIndex, setHistoryIndex] = useState<number>(-1);
  const deployingRef = useRef(false);

  const addLog = useCallback((level: LogEntry['level'], message: string, service?: PhaseId) => {
    setLogs(prev => [...prev.slice(-500), {
      id: generateId(),
      timestamp: formatTime(),
      level,
      message,
      service,
    }]);
  }, []);

  const setServiceStatus = useCallback((id: PhaseId, status: ServiceStatus, extra?: Partial<Service>) => {
    setServices(prev => prev.map(s => s.id === id ? { ...s, status, ...extra } : s));
  }, []);

  const deployPhase = useCallback(async (serviceId: PhaseId): Promise<boolean> => {
    const service = INITIAL_SERVICES.find(s => s.id === serviceId);
    if (!service) return false;

    setServiceStatus(serviceId, 'pending');
    setActivePhase(service.phase);

    const sequence = DEPLOY_SEQUENCES[serviceId] || [];
    for (const [level, msg] of sequence) {
      await new Promise(r => setTimeout(r, 350 + Math.random() * 500));
      addLog(level as LogEntry['level'], msg, serviceId);
    }

    await new Promise(r => setTimeout(r, 200));
    const latency = Math.floor(12 + Math.random() * 40);
    setServiceStatus(serviceId, 'online', { latency, uptime: '0s' });
    return true;
  }, [setServiceStatus, addLog]);

  const deployAll = useCallback(async () => {
    if (deployingRef.current) return;
    deployingRef.current = true;
    setDeploymentState('deploying');
    addLog('system', '━━━ FULL STACK DEPLOYMENT STARTED ━━━');

    for (const svc of INITIAL_SERVICES) {
      if (!deployingRef.current) break;
      await deployPhase(svc.id);
    }

    setDeploymentState('running');
    setActivePhase(0);
    addLog('success', '━━━ ALL SYSTEMS ONLINE ━━━');
    deployingRef.current = false;
  }, [deployPhase, addLog]);

  const destroyAll = useCallback(async () => {
    if (deployingRef.current) return;
    deployingRef.current = true;
    setDeploymentState('tearing-down');
    addLog('system', '━━━ TEARDOWN INITIATED ━━━');

    const reversed = [...INITIAL_SERVICES].reverse();
    for (const svc of reversed) {
      if (svc.status === 'offline') continue;
      setServiceStatus(svc.id, 'stopping');
      await new Promise(r => setTimeout(r, 700 + Math.random() * 600));
      setServiceStatus(svc.id, 'offline', { uptime: undefined, latency: undefined });
      addLog('info', `✓ ${svc.name} destroyed`, svc.id);
    }

    setDeploymentState('idle');
    setActivePhase(0);
    addLog('success', '━━━ TEARDOWN COMPLETE ━━━');
    deployingRef.current = false;
  }, [setServiceStatus, addLog]);

  const runHealthChecks = useCallback(async () => {
    addLog('system', '━━━ HEALTH CHECK ━━━');
    for (const svc of services) {
      await new Promise(r => setTimeout(r, 150));
      if (svc.status === 'online') {
        const ok = Math.random() > 0.05;
        addLog(ok ? 'success' : 'error',
          `[${svc.shortName}]  ${ok ? 'HEALTHY' : 'DEGRADED'}  ${svc.latency}ms`, svc.id);
      } else {
        addLog('warn', `[${svc.shortName}]  OFFLINE — skipped`, svc.id);
      }
    }
    addLog('system', '━━━ COMPLETE ━━━');
  }, [services, addLog]);

  const processCommand = useCallback(async (input: string) => {
    const trimmed = input.trim();
    if (!trimmed) return;

    setCommandHistory(prev => [trimmed, ...prev.slice(0, 99)]);
    setHistoryIndex(-1);
    addLog('cmd', `$ ${trimmed}`);

    const [cmd, ...args] = trimmed.toLowerCase().split(/\s+/);

    switch (cmd) {
      case 'help':
        // Print with preserved whitespace using pre-formatted lines
        HELP_TEXT.split('\n').forEach(line => addLog('info', line || ' '));
        break;

      case 'clear':
        setLogs([]);
        break;

      case 'version':
        addLog('info', 'AWS Event-Driven Demo  v1.0.0');
        addLog('info', 'Runtime: React + Vite  |  Infra: AWS Serverless');
        break;

      case 'next': {
        const next = Math.min(currentLearnPhase + 1, INITIAL_SERVICES.length);
        setCurrentLearnPhase(next);
        const svc = INITIAL_SERVICES.find(s => s.phase === next);
        addLog('info', `→ Phase ${next}: ${svc?.name}`);
        break;
      }

      case 'prev': {
        const prev = Math.max(currentLearnPhase - 1, 1);
        setCurrentLearnPhase(prev);
        const svc = INITIAL_SERVICES.find(s => s.phase === prev);
        addLog('info', `← Phase ${prev}: ${svc?.name}`);
        break;
      }

      case 'goto': {
        const n = parseInt(args[0]);
        if (isNaN(n) || n < 1 || n > INITIAL_SERVICES.length) {
          addLog('error', `Usage: goto <1-${INITIAL_SERVICES.length}>`);
        } else {
          setCurrentLearnPhase(n);
          const svc = INITIAL_SERVICES.find(s => s.phase === n);
          addLog('info', `→ Phase ${n}: ${svc?.name}`);
        }
        break;
      }

      case 'status': {
        const online = services.filter(s => s.status === 'online').length;
        addLog('info', `State: ${deploymentState.toUpperCase()}  |  Online: ${online}/${services.length}`);
        services.forEach(s => {
          const dot = s.status === 'online' ? '●' : s.status === 'pending' ? '◌' : '○';
          addLog('info', `  ${dot}  Ph${s.phase}  ${s.shortName.padEnd(10)}${s.status.toUpperCase()}${s.latency ? `  ${s.latency}ms` : ''}`);
        });
        break;
      }

      case 'deploy': {
        if (args.length === 0) {
          await deployAll();
        } else {
          const target = args[0];
          const phaseNum = parseInt(target);
          let serviceId: PhaseId | undefined;
          if (!isNaN(phaseNum)) {
            serviceId = INITIAL_SERVICES.find(s => s.phase === phaseNum)?.id;
          } else {
            serviceId = PHASE_NAME_MAP[target];
          }
          if (!serviceId) {
            addLog('error', `Unknown phase: "${target}". Type help for names.`);
          } else {
            const svc = services.find(s => s.id === serviceId);
            if (svc?.status === 'online') {
              addLog('warn', `${svc.name} is already ONLINE.`);
            } else {
              setDeploymentState('deploying');
              await deployPhase(serviceId!);
              setDeploymentState('running');
            }
          }
        }
        break;
      }

      case 'destroy': {
        if (args.length === 0) {
          await destroyAll();
        } else {
          const target = args[0];
          const serviceId = PHASE_NAME_MAP[target] || INITIAL_SERVICES.find(s => s.phase === parseInt(target))?.id;
          if (!serviceId) {
            addLog('error', `Unknown phase: "${target}".`);
          } else {
            const svc = services.find(s => s.id === serviceId);
            if (svc?.status === 'offline') {
              addLog('warn', `${svc?.name} is already OFFLINE.`);
            } else {
              addLog('warn', `Destroying ${svc?.name}...`);
              setServiceStatus(serviceId, 'stopping');
              await new Promise(r => setTimeout(r, 1000));
              setServiceStatus(serviceId, 'offline', { uptime: undefined, latency: undefined });
              addLog('success', `✓ ${svc?.name} destroyed`);
            }
          }
        }
        break;
      }

      case 'health':
        await runHealthChecks();
        break;

      case 'logs': {
        const filter = args[0] ? PHASE_NAME_MAP[args[0]] : undefined;
        const filtered = filter ? logs.filter(l => l.service === filter) : logs;
        const recent = filtered.slice(-20);
        addLog('info', `Last ${recent.length} entries${filter ? ` for ${filter}` : ''}:`);
        recent.forEach(l => addLog(l.level, `  ${l.message}`));
        break;
      }

      case 'metrics': {
        const online = services.filter(s => s.status === 'online');
        if (online.length === 0) {
          addLog('warn', 'No services online yet. Try: deploy');
        } else {
          addLog('info', '━━━ METRICS ━━━');
          online.forEach(s => {
            addLog('info', `[${s.shortName}]`);
            Object.entries(s.metrics || {}).forEach(([k, v]) => {
              addLog('info', `  ${k}: ${v}`);
            });
          });
        }
        break;
      }

      default:
        addLog('error', `Unknown command: "${cmd}". Type help.`);
    }
  }, [services, deploymentState, logs, addLog, deployAll, deployPhase, destroyAll, setServiceStatus, runHealthChecks, currentLearnPhase]);

  return {
    services,
    logs,
    deploymentState,
    activePhase,
    currentLearnPhase,
    setCurrentLearnPhase,
    commandHistory,
    historyIndex,
    setHistoryIndex,
    processCommand,
    deployAll,
    destroyAll,
  };
}
