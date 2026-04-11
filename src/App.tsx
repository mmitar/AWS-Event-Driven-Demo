
import { motion, AnimatePresence } from 'framer-motion';
import { useSystemState } from './useSystemState';
import { Header } from './components/Header';
import { ServiceCard } from './components/ServiceCard';
import { Terminal } from './components/Terminal';
import { Topology } from './components/Topology';

function StatusItem({ label, value, color }: { label: string; value: string; color: string }) {
  return (
    <div style={{ display: 'flex', gap: '5px', alignItems: 'center' }}>
      <span style={{ fontSize: '9px', color: 'var(--text-dim)', letterSpacing: '0.1em' }}>{label}:</span>
      <span style={{ fontSize: '9px', color, fontWeight: 600 }}>{value}</span>
    </div>
  );
}

function MetricBox({ label, value, sub, color }: { label: string; value: string; sub: string; color: string }) {
  return (
    <div style={{
      padding: '10px',
      border: '1px solid var(--border-dim)',
      borderRadius: '2px',
      background: 'rgba(0,0,0,0.2)',
    }}>
      <div style={{ fontSize: '8px', color: 'var(--text-dim)', letterSpacing: '0.1em', marginBottom: '4px' }}>{label}</div>
      <div style={{ fontSize: '20px', fontWeight: 800, color, lineHeight: 1 }}>{value}</div>
      <div style={{ fontSize: '8px', color: 'var(--text-dim)', marginTop: '2px' }}>{sub}</div>
    </div>
  );
}

function MetricsPanel({ services, onlineCount }: {
  services: any[];
  onlineCount: number;
}) {
  const online = services.filter((s: any) => s.status === 'online');
  const avgLatency = online.length > 0 
    ? Math.round(online.reduce((a: number, s: any) => a + (s.latency || 0), 0) / online.length)
    : 0;

  return (
    <div style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: '14px', overflowY: 'auto' }}>
      <div style={{ fontSize: '9px', color: 'var(--text-dim)', letterSpacing: '0.15em' }}>SYSTEM METRICS</div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
        <MetricBox label="ONLINE" value={`${onlineCount}`} sub="services" color="var(--accent-green)" />
        <MetricBox label="LATENCY" value={avgLatency > 0 ? `${avgLatency}` : '—'} sub="ms avg" color="var(--accent-cyan)" />
        <MetricBox label="PHASES" value={`${services.length}`} sub="total" color="var(--text-secondary)" />
        <MetricBox label="SECRETS" value="0" sub="stored" color="var(--accent-green)" />
      </div>

      <div style={{ fontSize: '9px', color: 'var(--text-dim)', letterSpacing: '0.15em', marginTop: '4px' }}>PHASE STATUS</div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
        {services.map((svc: any) => (
          <div key={svc.id} style={{ 
            display: 'flex', alignItems: 'center', justifyContent: 'space-between',
            padding: '5px 8px',
            background: svc.status === 'online' ? 'rgba(0,255,136,0.03)' : 'transparent',
            border: '1px solid var(--border-dim)', borderRadius: '2px', transition: 'all 0.3s ease',
          }}>
            <span style={{ fontSize: '9px', color: 'var(--text-secondary)' }}>{svc.shortName}</span>
            <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
              {svc.latency && <span style={{ fontSize: '9px', color: 'var(--text-dim)' }}>{svc.latency}ms</span>}
              <motion.span
                animate={svc.status === 'pending' || svc.status === 'stopping' ? { opacity: [1, 0.3, 1] } : {}}
                transition={{ duration: 1, repeat: Infinity }}
                style={{
                  fontSize: '8px', fontWeight: 700,
                  color: svc.status === 'online' ? 'var(--accent-green)'
                    : (svc.status === 'pending' || svc.status === 'stopping') ? 'var(--accent-amber)'
                    : svc.status === 'error' ? 'var(--accent-red)' : 'var(--text-dim)',
                }}
              >
                {svc.status === 'offline' ? '—' : svc.status.toUpperCase()}
              </motion.span>
            </div>
          </div>
        ))}
      </div>

      <div style={{
        padding: '10px', border: '1px solid var(--border-dim)', borderRadius: '2px',
        background: 'rgba(0,212,255,0.02)', marginTop: 'auto',
      }}>
        <div style={{ fontSize: '9px', color: 'var(--text-dim)', letterSpacing: '0.1em', marginBottom: '6px' }}>STACK</div>
        {[
          ['IaC', 'Terraform'], ['Auth', 'OIDC (zero-secret)'], ['DB', 'DynamoDB (PAY_PER_REQUEST)'],
          ['FN', 'Lambda (Node.js 20)'], ['GW', 'API Gateway HTTP'], ['UI', 'GitHub Pages + Vite'],
        ].map(([k, v]) => (
          <div key={k} style={{ display: 'flex', gap: '8px', marginBottom: '3px' }}>
            <span style={{ fontSize: '9px', color: 'var(--text-dim)', width: '24px', flexShrink: 0 }}>{k}</span>
            <span style={{ fontSize: '9px', color: 'var(--text-secondary)' }}>{v}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function App() {
  const {
    services, logs, deploymentState, activePhase,
    commandHistory, historyIndex, setHistoryIndex,
    processCommand, deployAll, destroyAll,
  } = useSystemState();

  const onlineCount = services.filter(s => s.status === 'online').length;
  const isBusy = deploymentState === 'deploying' || deploymentState === 'tearing-down';

  return (
    <div style={{ 
      width: '100vw', height: '100vh', overflow: 'hidden',
      display: 'flex', flexDirection: 'column', background: 'var(--bg-void)',
    }}>
      <div className="scanline" />
      <div className="noise" />
      <div className="grid-bg" style={{ position: 'fixed', inset: 0, opacity: 0.3, pointerEvents: 'none', zIndex: 0 }} />
      <div style={{
        position: 'fixed', top: '-30%', left: '50%', transform: 'translateX(-50%)',
        width: '60%', height: '40%',
        background: 'radial-gradient(ellipse, rgba(0,212,255,0.03) 0%, transparent 70%)',
        pointerEvents: 'none', zIndex: 0,
      }} />

      <div style={{ position: 'relative', zIndex: 1, display: 'flex', flexDirection: 'column', height: '100%' }}>
        <Header services={services} deploymentState={deploymentState} onDeploy={deployAll} onDestroy={destroyAll} />

        <div style={{ flex: 1, display: 'grid', gridTemplateColumns: '220px 1fr 280px', overflow: 'hidden' }}>
          <div style={{ borderRight: '1px solid var(--border-dim)', overflow: 'hidden', background: 'var(--bg-surface)' }}>
            <Topology services={services} activePhase={activePhase} />
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
            <div style={{
              padding: '16px', borderBottom: '1px solid var(--border-dim)',
              display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '6px',
              overflowY: 'auto', maxHeight: '45%',
            }}>
              <AnimatePresence>
                {services.map((svc, i) => (
                  <ServiceCard key={svc.id} service={svc} isActive={activePhase === svc.phase} index={i} />
                ))}
              </AnimatePresence>
            </div>

            <div style={{ flex: 1, overflow: 'hidden' }}>
              <Terminal
                logs={logs} commandHistory={commandHistory} historyIndex={historyIndex}
                setHistoryIndex={setHistoryIndex} onCommand={processCommand}
                deploymentState={deploymentState}
              />
            </div>
          </div>

          <div style={{ borderLeft: '1px solid var(--border-dim)', overflow: 'hidden', display: 'flex', flexDirection: 'column', background: 'var(--bg-surface)' }}>
            <MetricsPanel services={services} onlineCount={onlineCount} />
          </div>
        </div>

        <div style={{
          height: '24px', borderTop: '1px solid var(--border-dim)',
          display: 'flex', alignItems: 'center', gap: '20px', padding: '0 16px',
          background: 'var(--bg-surface)', flexShrink: 0,
        }}>
          <StatusItem label="STATE" value={deploymentState.toUpperCase()} 
            color={deploymentState === 'running' ? 'var(--accent-green)' : isBusy ? 'var(--accent-cyan)' : 'var(--text-dim)'} />
          <StatusItem label="SERVICES" value={`${onlineCount}/${services.length}`}
            color={onlineCount === services.length ? 'var(--accent-green)' : 'var(--text-secondary)'} />
          <StatusItem label="LOGS" value={`${logs.length}`} color="var(--text-dim)" />
          <div style={{ flex: 1 }} />
          <StatusItem label="REGION" value="us-east-1" color="var(--text-dim)" />
          <StatusItem label="RUNTIME" value="SERVERLESS" color="var(--text-dim)" />
          <motion.div
            animate={{ opacity: [1, 0, 1] }}
            transition={{ duration: 2, repeat: Infinity }}
            style={{ width: '6px', height: '6px', borderRadius: '50%', background: 'var(--accent-cyan)' }}
          />
        </div>
      </div>
    </div>
  );
}

export default App;
