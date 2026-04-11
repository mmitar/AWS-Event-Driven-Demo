import { motion } from 'framer-motion';
import type { Service } from '../types';

interface HeaderProps {
  services: Service[];
  deploymentState: string;
  onDeploy: () => void;
  onDestroy: () => void;
}

export function Header({ services, deploymentState, onDeploy, onDestroy }: HeaderProps) {
  const onlineCount = services.filter(s => s.status === 'online').length;
  const total = services.length;
  const isDeploying = deploymentState === 'deploying';
  const isTearing = deploymentState === 'tearing-down';
  const isRunning = deploymentState === 'running';
  const isBusy = isDeploying || isTearing;

  const systemHealth = onlineCount === 0 ? 'OFFLINE' 
    : onlineCount === total ? 'NOMINAL' 
    : isDeploying ? 'DEPLOYING'
    : isTearing ? 'TEARDOWN'
    : 'PARTIAL';

  const healthColor = systemHealth === 'NOMINAL' ? 'var(--accent-green)' 
    : systemHealth === 'OFFLINE' ? 'var(--text-dim)'
    : systemHealth === 'PARTIAL' ? 'var(--accent-amber)'
    : 'var(--accent-cyan)';

  return (
    <header style={{
      borderBottom: '1px solid var(--border-dim)',
      padding: '0 20px',
      display: 'flex',
      alignItems: 'center',
      gap: '20px',
      height: '52px',
      background: 'var(--bg-surface)',
      flexShrink: 0,
      position: 'relative',
    }}>
      {/* Logo / Title */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
        <motion.div
          animate={isBusy ? { rotate: 360 } : {}}
          transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
          style={{
            width: '20px',
            height: '20px',
            border: `1px solid ${healthColor}`,
            borderRadius: '2px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: isBusy ? `0 0 10px ${healthColor}40` : 'none',
            transition: 'all 0.3s ease',
          }}
        >
          <div style={{ width: '8px', height: '8px', background: healthColor, borderRadius: '1px' }} />
        </motion.div>
        <div>
          <div style={{ 
            fontSize: '13px', 
            fontWeight: 800, 
            letterSpacing: '0.15em', 
            color: 'var(--text-primary)',
            fontFamily: "'Syne', sans-serif",
          }}>
            CTRL-PLANE
          </div>
          <div style={{ fontSize: '8px', color: 'var(--text-dim)', letterSpacing: '0.2em' }}>
            SERVERLESS CONTROL INTERFACE
          </div>
        </div>
      </div>

      {/* Separator */}
      <div style={{ width: '1px', height: '28px', background: 'var(--border-dim)' }} />

      {/* System health */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
        <motion.div
          animate={{ opacity: [1, 0.3, 1] }}
          transition={{ duration: 2, repeat: Infinity }}
          style={{
            width: '6px',
            height: '6px',
            borderRadius: '50%',
            background: healthColor,
            boxShadow: `0 0 8px ${healthColor}`,
          }}
        />
        <span style={{ fontSize: '10px', color: healthColor, fontWeight: 700, letterSpacing: '0.1em' }}>
          {systemHealth}
        </span>
      </div>

      {/* Service count */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
        <span style={{ fontSize: '10px', color: 'var(--text-dim)' }}>SERVICES</span>
        <span style={{ fontSize: '10px', color: onlineCount > 0 ? 'var(--accent-green)' : 'var(--text-dim)', fontWeight: 700 }}>
          {onlineCount}
        </span>
        <span style={{ fontSize: '10px', color: 'var(--text-dim)' }}>/ {total}</span>
      </div>

      {/* Mini service indicators */}
      <div style={{ display: 'flex', gap: '3px', alignItems: 'center' }}>
        {services.map(s => (
          <motion.div
            key={s.id}
            animate={s.status === 'pending' || s.status === 'stopping' ? { opacity: [1, 0.2, 1] } : {}}
            transition={{ duration: 1, repeat: Infinity }}
            title={`Phase ${s.phase}: ${s.name} — ${s.status.toUpperCase()}`}
            style={{
              width: '14px',
              height: '4px',
              borderRadius: '1px',
              background: s.status === 'online' ? 'var(--accent-green)'
                : s.status === 'pending' || s.status === 'stopping' ? 'var(--accent-amber)'
                : s.status === 'error' ? 'var(--accent-red)'
                : 'var(--text-dim)',
              opacity: s.status === 'offline' ? 0.3 : 1,
              boxShadow: s.status === 'online' ? 'var(--glow-green)' : 'none',
              cursor: 'help',
            }}
          />
        ))}
      </div>

      <div style={{ flex: 1 }} />

      {/* Action buttons */}
      <div style={{ display: 'flex', gap: '8px' }}>
        <ActionButton
          label="▶ DEPLOY ALL"
          onClick={onDeploy}
          disabled={isBusy || isRunning}
          color="var(--accent-green)"
          glowColor="rgba(0,255,136,0.2)"
        />
        <ActionButton
          label="■ DESTROY"
          onClick={onDestroy}
          disabled={isBusy || deploymentState === 'idle'}
          color="var(--accent-red)"
          glowColor="rgba(255,51,85,0.2)"
        />
      </div>

      {/* Progress bar for active deployment */}
      {isBusy && (
        <motion.div
          animate={{ scaleX: [0, 1] }}
          transition={{ duration: 0.3 }}
          style={{
            position: 'absolute',
            bottom: 0,
            left: 0,
            right: 0,
            height: '1px',
            background: `linear-gradient(90deg, transparent, ${isTearing ? 'var(--accent-red)' : 'var(--accent-cyan)'}, transparent)`,
            transformOrigin: 'left',
          }}
        >
          <motion.div
            animate={{ x: ['-100%', '100%'] }}
            transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
            style={{
              position: 'absolute',
              inset: 0,
              background: 'inherit',
              opacity: 0.7,
            }}
          />
        </motion.div>
      )}
    </header>
  );
}

function ActionButton({ label, onClick, disabled, color, glowColor }: {
  label: string;
  onClick: () => void;
  disabled: boolean;
  color: string;
  glowColor: string;
}) {
  return (
    <motion.button
      whileHover={!disabled ? { scale: 1.02 } : {}}
      whileTap={!disabled ? { scale: 0.97 } : {}}
      onClick={!disabled ? onClick : undefined}
      style={{
        padding: '5px 14px',
        background: disabled ? 'transparent' : `${glowColor}`,
        border: `1px solid ${disabled ? 'var(--border-dim)' : color}`,
        borderRadius: '2px',
        color: disabled ? 'var(--text-dim)' : color,
        fontSize: '10px',
        fontWeight: 700,
        letterSpacing: '0.08em',
        cursor: disabled ? 'not-allowed' : 'pointer',
        fontFamily: "'JetBrains Mono', monospace",
        boxShadow: disabled ? 'none' : `0 0 12px ${glowColor}`,
        transition: 'all 0.2s ease',
      }}
    >
      {label}
    </motion.button>
  );
}
