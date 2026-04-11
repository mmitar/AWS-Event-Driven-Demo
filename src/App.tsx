import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useSystemState } from './useSystemState';
import { Header } from './components/Header';
import { ServiceCard } from './components/ServiceCard';
import { Terminal } from './components/Terminal';
import { Topology } from './components/Topology';
import { INITIAL_SERVICES, COURSE_SUBTITLE } from './data';

// ── Responsive hook ───────────────────────────────────────────────────────────
function useViewport() {
  const [width, setWidth] = useState(window.innerWidth);
  useState(() => {
    const handler = () => setWidth(window.innerWidth);
    window.addEventListener('resize', handler);
    return () => window.removeEventListener('resize', handler);
  });
  return { isMobile: width < 768, isTablet: width < 1100, width };
}

// ── Learning Phase Panel ──────────────────────────────────────────────────────
function LearnPanel({ phase, services }: { phase: number; services: typeof INITIAL_SERVICES }) {
  const svc = services.find(s => s.phase === phase);
  if (!svc) return null;
  const isOnline = svc.status === 'online';

  return (
    <motion.div
      key={phase}
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      style={{
        padding: '18px 20px',
        borderBottom: '1px solid var(--border-dim)',
        background: isOnline ? 'rgba(0,255,136,0.02)' : 'rgba(0,212,255,0.015)',
        flexShrink: 0,
      }}
    >
      {/* Phase badge + title */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '10px' }}>
        <div style={{
          padding: '3px 10px',
          border: `1px solid ${isOnline ? 'var(--accent-green)' : 'var(--accent-cyan)'}`,
          borderRadius: '2px',
          fontSize: '11px', fontWeight: 700, letterSpacing: '0.1em',
          color: isOnline ? 'var(--accent-green)' : 'var(--accent-cyan)',
          background: isOnline ? 'rgba(0,255,136,0.06)' : 'rgba(0,212,255,0.06)',
          flexShrink: 0,
        }}>
          PHASE {phase}
        </div>
        <h2 style={{
          fontSize: '16px', fontWeight: 800, color: 'var(--text-primary)',
          fontFamily: "'Syne', sans-serif", letterSpacing: '0.05em',
          margin: 0,
        }}>
          {svc.name}
        </h2>
        {isOnline && (
          <motion.span
            animate={{ opacity: [1, 0.5, 1] }}
            transition={{ duration: 2, repeat: Infinity }}
            style={{
              fontSize: '11px', fontWeight: 700, color: 'var(--accent-green)',
              textShadow: '0 0 8px rgba(0,255,136,0.6)',
              marginLeft: 'auto', flexShrink: 0,
            }}
          >● LIVE</motion.span>
        )}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
        {/* Objective */}
        <div>
          <div style={{ fontSize: '10px', color: 'var(--text-dim)', letterSpacing: '0.12em', marginBottom: '5px', fontWeight: 600 }}>
            LEARNING OBJECTIVE
          </div>
          <p style={{ fontSize: '13px', color: 'var(--text-secondary)', lineHeight: 1.6, margin: 0 }}>
            {svc.learningObjective}
          </p>
        </div>

        {/* What gets deployed */}
        <div>
          <div style={{ fontSize: '10px', color: 'var(--text-dim)', letterSpacing: '0.12em', marginBottom: '5px', fontWeight: 600 }}>
            WHAT IS DEPLOYED
          </div>
          <p style={{ fontSize: '13px', color: 'var(--text-secondary)', lineHeight: 1.6, margin: 0 }}>
            {svc.whatIsDeployed}
          </p>
        </div>
      </div>
    </motion.div>
  );
}

// ── Collapsible pane wrapper ──────────────────────────────────────────────────
function CollapsiblePane({
  label, isOpen, onToggle, children, style = {},
}: {
  label: string; isOpen: boolean; onToggle: () => void;
  children: React.ReactNode; style?: React.CSSProperties;
}) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', overflow: 'hidden', ...style }}>
      <button
        onClick={onToggle}
        style={{
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          padding: '8px 14px',
          background: 'var(--bg-surface)', border: 'none',
          borderBottom: `1px solid var(--border-dim)`,
          color: 'var(--text-secondary)', fontSize: '11px', fontWeight: 700,
          letterSpacing: '0.1em', cursor: 'pointer',
          fontFamily: "'JetBrains Mono', monospace",
          flexShrink: 0,
          textAlign: 'left',
          width: '100%',
        }}
      >
        <span>{label}</span>
        <span style={{ color: 'var(--text-dim)', fontSize: '13px' }}>{isOpen ? '▾' : '▸'}</span>
      </button>
      <AnimatePresence initial={false}>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25 }}
            style={{ overflow: 'hidden', flex: 1, minHeight: 0 }}
          >
            {children}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ── Status bar ────────────────────────────────────────────────────────────────
function StatusBar({ deploymentState, onlineCount, total, logsCount }: {
  deploymentState: string; onlineCount: number; total: number; logsCount: number;
}) {
  const isBusy = deploymentState === 'deploying' || deploymentState === 'tearing-down';
  const stateColor = deploymentState === 'running' ? 'var(--accent-green)'
    : isBusy ? 'var(--accent-cyan)' : 'var(--text-dim)';

  return (
    <div style={{
      height: '28px', borderTop: '1px solid var(--border-dim)',
      display: 'flex', alignItems: 'center', gap: '20px', padding: '0 16px',
      background: 'var(--bg-surface)', flexShrink: 0,
    }}>
      {[
        { label: 'STATE',    value: deploymentState.toUpperCase(), color: stateColor },
        { label: 'ONLINE',   value: `${onlineCount}/${total}`,     color: onlineCount === total && total > 0 ? 'var(--accent-green)' : 'var(--text-secondary)' },
        { label: 'LOGS',     value: `${logsCount}`,                color: 'var(--text-dim)' },
      ].map(({ label, value, color }) => (
        <div key={label} style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
          <span style={{ fontSize: '11px', color: 'var(--text-dim)', letterSpacing: '0.08em' }}>{label}:</span>
          <span style={{ fontSize: '11px', color, fontWeight: 700 }}>{value}</span>
        </div>
      ))}
      <div style={{ flex: 1 }} />
      <span style={{ fontSize: '11px', color: 'var(--text-dim)' }}>AWS us-east-1</span>
      <span style={{ fontSize: '11px', color: 'var(--text-dim)' }}>SERVERLESS</span>
      <motion.div
        animate={{ opacity: [1, 0.2, 1] }}
        transition={{ duration: 2, repeat: Infinity }}
        style={{ width: '7px', height: '7px', borderRadius: '50%', background: 'var(--accent-cyan)', boxShadow: '0 0 6px var(--accent-cyan)' }}
      />
    </div>
  );
}

// ── Metrics panel ─────────────────────────────────────────────────────────────
function MetricsPanel({ services }: { services: typeof INITIAL_SERVICES }) {
  const online = services.filter(s => s.status === 'online');
  const onlineCount = online.length;
  const avgLatency = online.length > 0
    ? Math.round(online.reduce((a, s) => a + (s.latency || 0), 0) / online.length) : 0;

  return (
    <div style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: '12px', overflowY: 'auto', height: '100%' }}>
      <div style={{ fontSize: '11px', color: 'var(--text-dim)', letterSpacing: '0.12em', fontWeight: 600 }}>METRICS</div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
        {[
          { label: 'ONLINE',  value: `${onlineCount}`,              sub: 'services', color: 'var(--accent-green)' },
          { label: 'LATENCY', value: avgLatency > 0 ? `${avgLatency}` : '—', sub: 'ms avg', color: 'var(--accent-cyan)' },
          { label: 'PHASES',  value: `${services.length}`,          sub: 'total',    color: 'var(--text-secondary)' },
          { label: 'SECRETS', value: '0',                           sub: 'stored',   color: 'var(--accent-green)' },
        ].map(({ label, value, sub, color }) => (
          <div key={label} style={{
            padding: '10px', border: '1px solid var(--border-dim)',
            borderRadius: '2px', background: 'rgba(0,0,0,0.2)',
          }}>
            <div style={{ fontSize: '10px', color: 'var(--text-dim)', letterSpacing: '0.1em', marginBottom: '3px' }}>{label}</div>
            <div style={{ fontSize: '22px', fontWeight: 800, color, lineHeight: 1 }}>{value}</div>
            <div style={{ fontSize: '10px', color: 'var(--text-dim)', marginTop: '2px' }}>{sub}</div>
          </div>
        ))}
      </div>

      <div style={{ fontSize: '11px', color: 'var(--text-dim)', letterSpacing: '0.12em', fontWeight: 600, marginTop: '4px' }}>
        SERVICE STATUS
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
        {services.map(svc => (
          <div key={svc.id} style={{
            display: 'flex', alignItems: 'center', justifyContent: 'space-between',
            padding: '7px 10px',
            background: svc.status === 'online' ? 'rgba(0,255,136,0.03)' : 'transparent',
            border: '1px solid var(--border-dim)', borderRadius: '2px',
          }}>
            <span style={{ fontSize: '12px', color: 'var(--text-secondary)', fontWeight: 600 }}>{svc.shortName}</span>
            <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
              {svc.latency && <span style={{ fontSize: '11px', color: 'var(--text-dim)' }}>{svc.latency}ms</span>}
              <motion.span
                animate={svc.status === 'pending' || svc.status === 'stopping' ? { opacity: [1, 0.3, 1] } : {}}
                transition={{ duration: 1.2, repeat: Infinity }}
                style={{
                  fontSize: '10px', fontWeight: 700, letterSpacing: '0.06em',
                  color: svc.status === 'online' ? '#00ff88'
                    : (svc.status === 'pending' || svc.status === 'stopping') ? '#ffaa00'
                    : svc.status === 'error' ? '#ff3355' : 'var(--text-dim)',
                  textShadow: svc.status === 'online' ? '0 0 8px rgba(0,255,136,0.7)' : 'none',
                }}
              >
                {svc.status === 'offline' ? '—' : svc.status.toUpperCase()}
              </motion.span>
            </div>
          </div>
        ))}
      </div>

      {/* Stack summary */}
      <div style={{
        padding: '12px', border: '1px solid var(--border-dim)', borderRadius: '2px',
        background: 'rgba(0,212,255,0.02)', marginTop: 'auto',
      }}>
        <div style={{ fontSize: '10px', color: 'var(--text-dim)', letterSpacing: '0.1em', marginBottom: '8px' }}>STACK</div>
        {[
          ['IaC',  'Terraform'],
          ['Auth', 'OIDC — zero secrets'],
          ['DB',   'DynamoDB on-demand'],
          ['FN',   'Lambda Node.js 20'],
          ['GW',   'API Gateway HTTP'],
          ['UI',   'GitHub Pages + Vite'],
        ].map(([k, v]) => (
          <div key={k} style={{ display: 'flex', gap: '10px', marginBottom: '4px' }}>
            <span style={{ fontSize: '11px', color: 'var(--text-dim)', width: '28px', flexShrink: 0 }}>{k}</span>
            <span style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>{v}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

// ── Root App ──────────────────────────────────────────────────────────────────
export default function App() {
  const {
    services, logs, deploymentState, activePhase,
    currentLearnPhase, setCurrentLearnPhase,
    commandHistory, historyIndex, setHistoryIndex,
    processCommand, deployAll, destroyAll,
  } = useSystemState();

  const { isMobile, isTablet } = useViewport();

  // Collapsible pane state (mobile-first: topology + metrics collapsed by default on small screens)
  const [showTopology,  setShowTopology]  = useState(!isMobile);
  const [showCards,     setShowCards]     = useState(true);
  const [showMetrics,   setShowMetrics]   = useState(!isMobile);
  const [showLearn,     setShowLearn]     = useState(true);

  const onlineCount = services.filter(s => s.status === 'online').length;

  const handleNext = () => setCurrentLearnPhase(p => Math.min(p + 1, INITIAL_SERVICES.length));
  const handlePrev = () => setCurrentLearnPhase(p => Math.max(p - 1, 1));

  return (
    <div style={{
      width: '100vw', height: '100vh', overflow: 'hidden',
      display: 'flex', flexDirection: 'column',
      background: 'var(--bg-void)',
    }}>
      {/* Atmosphere */}
      <div className="scanline" />
      <div className="noise" />
      <div className="grid-bg" style={{ position: 'fixed', inset: 0, opacity: 0.25, pointerEvents: 'none', zIndex: 0 }} />
      <div style={{
        position: 'fixed', top: '-25%', left: '50%', transform: 'translateX(-50%)',
        width: '70%', height: '50%',
        background: 'radial-gradient(ellipse, rgba(0,212,255,0.04) 0%, transparent 70%)',
        pointerEvents: 'none', zIndex: 0,
      }} />

      <div style={{ position: 'relative', zIndex: 1, display: 'flex', flexDirection: 'column', height: '100%' }}>
        <Header
          services={services}
          deploymentState={deploymentState}
          currentLearnPhase={currentLearnPhase}
          onNext={handleNext}
          onPrev={handlePrev}
          onDeploy={deployAll}
          onDestroy={destroyAll}
        />

        {/* Course subtitle — shown once at top below header */}
        {onlineCount === 0 && (
          <div style={{
            padding: '10px 20px',
            borderBottom: '1px solid var(--border-dim)',
            background: 'rgba(0,212,255,0.02)',
            flexShrink: 0,
          }}>
            <p style={{ fontSize: '13px', color: 'var(--text-dim)', margin: 0, lineHeight: 1.55 }}>
              {COURSE_SUBTITLE}
            </p>
          </div>
        )}

        {/* Main area */}
        <div style={{
          flex: 1,
          display: 'flex',
          flexDirection: isMobile ? 'column' : 'row',
          overflow: 'hidden',
          minHeight: 0,
        }}>

          {/* ── LEFT COLUMN: Topology ── */}
          {!isMobile ? (
            <div style={{
              width: isTablet ? '180px' : '210px',
              borderRight: '1px solid var(--border-dim)',
              background: 'var(--bg-surface)',
              display: 'flex', flexDirection: 'column',
              overflow: 'hidden', flexShrink: 0,
            }}>
              <Topology
                services={services}
                activePhase={activePhase}
                currentLearnPhase={currentLearnPhase}
                onSelectPhase={setCurrentLearnPhase}
              />
            </div>
          ) : (
            <CollapsiblePane
              label={`PHASES  ·  ${onlineCount}/${services.length} ONLINE`}
              isOpen={showTopology}
              onToggle={() => setShowTopology(v => !v)}
            >
              <div style={{ maxHeight: '260px', overflow: 'hidden', background: 'var(--bg-surface)' }}>
                <Topology
                  services={services}
                  activePhase={activePhase}
                  currentLearnPhase={currentLearnPhase}
                  onSelectPhase={setCurrentLearnPhase}
                />
              </div>
            </CollapsiblePane>
          )}

          {/* ── CENTER COLUMN ── */}
          <div style={{
            flex: 1,
            display: 'flex', flexDirection: 'column',
            overflow: 'hidden', minWidth: 0,
          }}>
            {/* Learning objective panel */}
            <CollapsiblePane
              label={`PHASE ${currentLearnPhase} — LEARNING GUIDE`}
              isOpen={showLearn}
              onToggle={() => setShowLearn(v => !v)}
            >
              <LearnPanel phase={currentLearnPhase} services={services} />
            </CollapsiblePane>

            {/* Service cards */}
            <CollapsiblePane
              label="SERVICE HEALTH"
              isOpen={showCards}
              onToggle={() => setShowCards(v => !v)}
            >
              <div style={{
                padding: '12px',
                display: 'grid',
                gridTemplateColumns: isMobile ? '1fr' : 'repeat(2, 1fr)',
                gap: '6px',
                overflowY: 'auto',
                maxHeight: isMobile ? '280px' : '240px',
                background: 'var(--bg-void)',
              }}>
                {services.map((svc, i) => (
                  <ServiceCard
                    key={svc.id}
                    service={svc}
                    isActive={activePhase === svc.phase}
                    isCurrentPhase={currentLearnPhase === svc.phase}
                    index={i}
                  />
                ))}
              </div>
            </CollapsiblePane>

            {/* Terminal — always visible, takes remaining space */}
            <div style={{ flex: 1, minHeight: 0, overflow: 'hidden' }}>
              <Terminal
                logs={logs}
                commandHistory={commandHistory}
                historyIndex={historyIndex}
                setHistoryIndex={setHistoryIndex}
                onCommand={processCommand}
                deploymentState={deploymentState}
                currentLearnPhase={currentLearnPhase}
                totalPhases={INITIAL_SERVICES.length}
              />
            </div>
          </div>

          {/* ── RIGHT COLUMN: Metrics ── */}
          {!isMobile ? (
            <div style={{
              width: isTablet ? '220px' : '260px',
              borderLeft: '1px solid var(--border-dim)',
              background: 'var(--bg-surface)',
              display: 'flex', flexDirection: 'column',
              overflow: 'hidden', flexShrink: 0,
            }}>
              <MetricsPanel services={services} />
            </div>
          ) : (
            <CollapsiblePane
              label="METRICS + STACK"
              isOpen={showMetrics}
              onToggle={() => setShowMetrics(v => !v)}
            >
              <div style={{ maxHeight: '320px', overflow: 'auto', background: 'var(--bg-surface)' }}>
                <MetricsPanel services={services} />
              </div>
            </CollapsiblePane>
          )}
        </div>

        <StatusBar
          deploymentState={deploymentState}
          onlineCount={onlineCount}
          total={services.length}
          logsCount={logs.length}
        />
      </div>
    </div>
  );
}
