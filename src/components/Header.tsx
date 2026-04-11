import { motion } from 'framer-motion';
import type { Service } from '../types';
import { INITIAL_SERVICES, COURSE_TITLE } from '../data';

interface HeaderProps {
  services: Service[];
  deploymentState: string;
  currentLearnPhase: number;
  onNext: () => void;
  onPrev: () => void;
  onDeploy: () => void;
  onDestroy: () => void;
}

export function Header({ services, deploymentState, currentLearnPhase, onNext, onPrev, onDeploy, onDestroy }: HeaderProps) {
  const onlineCount = services.filter(s => s.status === 'online').length;
  const total = services.length;
  const isBusy = deploymentState === 'deploying' || deploymentState === 'tearing-down';
  const isTearing = deploymentState === 'tearing-down';
  const isRunning = deploymentState === 'running';
  const isFirst = currentLearnPhase === 1;
  const isLast = currentLearnPhase === INITIAL_SERVICES.length;

  const healthColor = onlineCount === total ? 'var(--accent-green)'
    : isBusy ? 'var(--accent-cyan)'
    : onlineCount > 0 ? 'var(--accent-amber)'
    : 'var(--text-dim)';

  return (
    <header style={{
      borderBottom: '1px solid var(--border-dim)',
      padding: '0 16px',
      display: 'flex',
      alignItems: 'center',
      gap: '12px',
      height: '56px',
      background: 'var(--bg-surface)',
      flexShrink: 0,
      position: 'relative',
    }}>
      {/* Logo */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexShrink: 0 }}>
        <motion.div
          animate={isBusy ? { rotate: 360 } : {}}
          transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
          style={{
            width: '22px', height: '22px',
            border: `1px solid ${healthColor}`,
            borderRadius: '3px',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            boxShadow: isBusy ? `0 0 12px ${healthColor}60` : 'none',
            transition: 'all 0.3s ease',
          }}
        >
          <div style={{ width: '9px', height: '9px', background: healthColor, borderRadius: '1px' }} />
        </motion.div>
        <div>
          <div style={{ fontSize: '14px', fontWeight: 800, letterSpacing: '0.12em', color: 'var(--text-primary)', fontFamily: "'Syne', sans-serif", lineHeight: 1 }}>
            {COURSE_TITLE}
          </div>
          <div style={{ fontSize: '10px', color: 'var(--text-dim)', letterSpacing: '0.15em', marginTop: '2px' }}>
            LEARNING PLATFORM
          </div>
        </div>
      </div>

      <div style={{ width: '1px', height: '28px', background: 'var(--border-dim)', flexShrink: 0 }} />

      {/* Phase progress indicators */}
      <div style={{ display: 'flex', gap: '4px', alignItems: 'center', flexShrink: 0 }}>
        {services.map(s => (
          <motion.div
            key={s.id}
            animate={s.status === 'pending' || s.status === 'stopping' ? { opacity: [1, 0.3, 1] } : {}}
            transition={{ duration: 1, repeat: Infinity }}
            title={`Phase ${s.phase}: ${s.name} — ${s.status.toUpperCase()}`}
            style={{
              width: s.phase === currentLearnPhase ? '20px' : '14px',
              height: '5px',
              borderRadius: '2px',
              background: s.status === 'online' ? 'var(--accent-green)'
                : s.status === 'pending' || s.status === 'stopping' ? 'var(--accent-amber)'
                : s.status === 'error' ? 'var(--accent-red)'
                : s.phase === currentLearnPhase ? 'var(--accent-cyan)'
                : 'var(--border-glow)',
              boxShadow: s.status === 'online' ? '0 0 6px var(--accent-green), 0 0 12px rgba(0,255,136,0.4)'
                : s.phase === currentLearnPhase ? '0 0 6px var(--accent-cyan)' : 'none',
              transition: 'all 0.3s ease',
              cursor: 'help',
            }}
          />
        ))}
      </div>

      <div style={{ flex: 1 }} />

      {/* Services online count */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '5px', flexShrink: 0 }}>
        <motion.div
          animate={{ opacity: [1, 0.4, 1] }}
          transition={{ duration: 2, repeat: Infinity }}
          style={{ width: '7px', height: '7px', borderRadius: '50%', background: healthColor, boxShadow: `0 0 8px ${healthColor}` }}
        />
        <span style={{ fontSize: '12px', color: healthColor, fontWeight: 700 }}>
          {onlineCount}/{total}
        </span>
        <span style={{ fontSize: '11px', color: 'var(--text-dim)' }}>online</span>
      </div>

      <div style={{ width: '1px', height: '28px', background: 'var(--border-dim)', flexShrink: 0 }} />

      {/* Navigation buttons */}
      <div style={{ display: 'flex', gap: '6px', alignItems: 'center', flexShrink: 0 }}>
        <NavButton label="← PREV" onClick={onPrev} disabled={isFirst || isBusy} />
        <div style={{
          padding: '4px 10px',
          border: '1px solid var(--border-glow)',
          borderRadius: '2px',
          fontSize: '12px',
          color: 'var(--accent-cyan)',
          fontWeight: 700,
          letterSpacing: '0.06em',
          background: 'rgba(0,212,255,0.05)',
          minWidth: '64px',
          textAlign: 'center',
        }}>
          PH {currentLearnPhase} / {total}
        </div>
        <NavButton label="NEXT →" onClick={onNext} disabled={isLast || isBusy} />
      </div>

      <div style={{ width: '1px', height: '28px', background: 'var(--border-dim)', flexShrink: 0 }} />

      {/* Deploy / Destroy */}
      <div style={{ display: 'flex', gap: '6px', flexShrink: 0 }}>
        <ActionButton label="▶ RUN" onClick={onDeploy} disabled={isBusy || isRunning} color="var(--accent-green)" glow="rgba(0,255,136,0.2)" />
        <ActionButton label="■ RESET" onClick={onDestroy} disabled={isBusy || deploymentState === 'idle'} color="var(--accent-red)" glow="rgba(255,51,85,0.2)" />
      </div>

      {/* Busy progress sweep */}
      {isBusy && (
        <motion.div style={{
          position: 'absolute', bottom: 0, left: 0, right: 0, height: '2px',
          background: `linear-gradient(90deg, transparent, ${isTearing ? 'var(--accent-red)' : 'var(--accent-cyan)'}, transparent)`,
          overflow: 'hidden',
        }}>
          <motion.div
            animate={{ x: ['-100%', '100%'] }}
            transition={{ duration: 1.8, repeat: Infinity, ease: 'linear' }}
            style={{ position: 'absolute', inset: 0, background: 'inherit' }}
          />
        </motion.div>
      )}
    </header>
  );
}

function NavButton({ label, onClick, disabled }: { label: string; onClick: () => void; disabled: boolean }) {
  return (
    <motion.button
      whileHover={!disabled ? { scale: 1.03 } : {}}
      whileTap={!disabled ? { scale: 0.97 } : {}}
      onClick={!disabled ? onClick : undefined}
      style={{
        padding: '5px 12px',
        background: 'transparent',
        border: `1px solid ${disabled ? 'var(--border-dim)' : 'var(--border-glow)'}`,
        borderRadius: '2px',
        color: disabled ? 'var(--text-dim)' : 'var(--text-secondary)',
        fontSize: '11px', fontWeight: 700, letterSpacing: '0.08em',
        cursor: disabled ? 'not-allowed' : 'pointer',
        fontFamily: "'JetBrains Mono', monospace",
        transition: 'all 0.2s ease',
      }}
    >{label}</motion.button>
  );
}

function ActionButton({ label, onClick, disabled, color, glow }: {
  label: string; onClick: () => void; disabled: boolean; color: string; glow: string;
}) {
  return (
    <motion.button
      whileHover={!disabled ? { scale: 1.03 } : {}}
      whileTap={!disabled ? { scale: 0.97 } : {}}
      onClick={!disabled ? onClick : undefined}
      style={{
        padding: '5px 14px',
        background: disabled ? 'transparent' : glow,
        border: `1px solid ${disabled ? 'var(--border-dim)' : color}`,
        borderRadius: '2px',
        color: disabled ? 'var(--text-dim)' : color,
        fontSize: '11px', fontWeight: 700, letterSpacing: '0.08em',
        cursor: disabled ? 'not-allowed' : 'pointer',
        fontFamily: "'JetBrains Mono', monospace",
        boxShadow: disabled ? 'none' : `0 0 12px ${glow}`,
        transition: 'all 0.2s ease',
      }}
    >{label}</motion.button>
  );
}
