import { motion } from 'framer-motion';
import type { Service } from '../types';

interface ServiceCardProps {
  service: Service;
  isActive: boolean;
  isCurrentPhase: boolean;
  index: number;
}

// Consistent full-brightness colors — no dim variants that could look broken
const STATUS_CONFIG = {
  offline:  { label: 'OFFLINE',  dot: '#3a6080',  border: '#1a3a55', glow: 'none',                          bg: 'transparent' },
  pending:  { label: 'PENDING',  dot: '#ffaa00',  border: '#664400', glow: '0 0 14px rgba(255,170,0,0.6)',  bg: 'rgba(255,170,0,0.04)' },
  online:   { label: 'ONLINE',   dot: '#00ff88',  border: '#005533', glow: '0 0 14px rgba(0,255,136,0.6)',  bg: 'rgba(0,255,136,0.04)' },
  error:    { label: 'ERROR',    dot: '#ff3355',  border: '#660022', glow: '0 0 14px rgba(255,51,85,0.6)',   bg: 'rgba(255,51,85,0.04)' },
  stopping: { label: 'STOPPING', dot: '#cc55ff',  border: '#550077', glow: '0 0 14px rgba(204,85,255,0.6)', bg: 'rgba(204,85,255,0.04)' },
};

export function ServiceCard({ service, isActive, isCurrentPhase, index }: ServiceCardProps) {
  const cfg = STATUS_CONFIG[service.status];
  const isOnline = service.status === 'online';
  const isPending = service.status === 'pending' || service.status === 'stopping';

  const borderColor = isCurrentPhase
    ? 'var(--accent-cyan)'
    : isOnline ? cfg.border
    : isActive ? 'rgba(0,212,255,0.4)'
    : 'var(--border-dim)';

  return (
    <motion.div
      initial={{ opacity: 0, x: -12 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.04, duration: 0.35 }}
      style={{
        position: 'relative',
        padding: '14px 16px',
        background: isCurrentPhase ? 'rgba(0,212,255,0.04)' : cfg.bg,
        border: `1px solid ${borderColor}`,
        borderRadius: '3px',
        overflow: 'hidden',
        transition: 'border-color 0.3s ease, background 0.3s ease',
        boxShadow: isCurrentPhase ? '0 0 0 1px rgba(0,212,255,0.15)' : 'none',
      }}
    >
      {/* Left accent bar */}
      {(isOnline || isActive || isCurrentPhase) && (
        <motion.div
          initial={isOnline ? false : { scaleY: 0 }}
          animate={{ scaleY: 1 }}
          style={{
            position: 'absolute', left: 0, top: 0, bottom: 0, width: '3px',
            background: isCurrentPhase ? 'var(--accent-cyan)' : isOnline ? cfg.dot : 'var(--accent-cyan)',
            boxShadow: isCurrentPhase ? '0 0 8px var(--accent-cyan)' : isOnline ? cfg.glow : 'none',
            transformOrigin: 'top',
          }}
        />
      )}

      <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px' }}>
        {/* Status dot */}
        <div style={{ marginTop: '3px', flexShrink: 0 }}>
          <motion.div
            animate={isPending ? { scale: [1, 1.5, 1], opacity: [1, 0.5, 1] } : {}}
            transition={{ duration: 1.2, repeat: Infinity }}
            style={{
              width: '10px', height: '10px', borderRadius: '50%',
              background: cfg.dot,
              boxShadow: isOnline || isPending ? cfg.glow : 'none',
            }}
          />
        </div>

        <div style={{ flex: 1, minWidth: 0 }}>
          {/* Phase + name + status */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '5px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span style={{ fontSize: '11px', color: 'var(--text-dim)', fontWeight: 600, letterSpacing: '0.08em' }}>
                PH{service.phase}
              </span>
              <span style={{
                fontSize: '13px', fontWeight: 700, letterSpacing: '0.06em',
                color: isCurrentPhase ? 'var(--accent-cyan)'
                  : isOnline ? cfg.dot
                  : isActive ? 'var(--accent-cyan)'
                  : 'var(--text-secondary)',
                transition: 'color 0.3s ease',
              }}>
                {service.shortName}
              </span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              {isOnline && service.latency && (
                <span style={{ fontSize: '11px', color: 'var(--text-dim)' }}>{service.latency}ms</span>
              )}
              <motion.span
                animate={isPending ? { opacity: [1, 0.4, 1] } : {}}
                transition={{ duration: 1.2, repeat: Infinity }}
                style={{
                  fontSize: '11px', fontWeight: 700, letterSpacing: '0.1em',
                  color: cfg.dot,
                  textShadow: isOnline || isPending ? cfg.glow.replace('0 0 14px', '0 0 8px') : 'none',
                }}
              >
                {cfg.label}
              </motion.span>
            </div>
          </div>

          {/* Description */}
          <p style={{ fontSize: '12px', color: 'var(--text-dim)', lineHeight: 1.45, marginBottom: isOnline ? '8px' : 0 }}>
            {service.description}
          </p>

          {/* Metrics when online */}
          {isOnline && service.metrics && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.2 }}
              style={{ display: 'flex', gap: '14px', flexWrap: 'wrap' }}
            >
              {Object.entries(service.metrics).slice(0, 3).map(([k, v]) => (
                <span key={k} style={{ fontSize: '11px', color: 'var(--text-dim)' }}>
                  <span style={{ color: 'var(--text-secondary)' }}>{k}:</span> {String(v)}
                </span>
              ))}
            </motion.div>
          )}
        </div>
      </div>

      {/* Pending shimmer */}
      {isPending && (
        <motion.div
          animate={{ x: ['-100%', '200%'] }}
          transition={{ duration: 1.6, repeat: Infinity, ease: 'linear' }}
          style={{
            position: 'absolute', inset: 0,
            background: 'linear-gradient(90deg, transparent, rgba(0,212,255,0.05), transparent)',
            pointerEvents: 'none',
          }}
        />
      )}
    </motion.div>
  );
}
