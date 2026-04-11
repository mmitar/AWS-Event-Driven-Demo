import { motion } from 'framer-motion';
import type { Service } from '../types';

interface ServiceCardProps {
  service: Service;
  isActive: boolean;
  index: number;
}

const STATUS_CONFIG = {
  offline:  { label: 'OFFLINE',  dot: '#2a4a60',  ring: '#112233', glow: 'none' },
  pending:  { label: 'PENDING',  dot: '#ffaa00',  ring: '#553300', glow: '0 0 12px rgba(255,170,0,0.5)' },
  online:   { label: 'ONLINE',   dot: '#00ff88',  ring: '#004422', glow: '0 0 12px rgba(0,255,136,0.5)' },
  error:    { label: 'ERROR',    dot: '#ff3355',  ring: '#440011', glow: '0 0 12px rgba(255,51,85,0.5)' },
  stopping: { label: 'STOPPING', dot: '#aa44ff',  ring: '#330055', glow: '0 0 12px rgba(170,68,255,0.5)' },
};

export function ServiceCard({ service, isActive, index }: ServiceCardProps) {
  const cfg = STATUS_CONFIG[service.status];
  const isOnline = service.status === 'online';
  const isPending = service.status === 'pending' || service.status === 'stopping';

  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.05, duration: 0.4 }}
      style={{
        position: 'relative',
        padding: '12px 14px',
        background: isActive ? 'rgba(0,212,255,0.04)' : isOnline ? 'rgba(0,255,136,0.02)' : 'var(--bg-panel)',
        border: `1px solid ${isActive ? 'rgba(0,212,255,0.3)' : isOnline ? 'rgba(0,255,136,0.15)' : 'var(--border-dim)'}`,
        borderRadius: '2px',
        cursor: 'default',
        transition: 'all 0.3s ease',
        overflow: 'hidden',
      }}
    >
      {/* Active phase indicator bar */}
      {isActive && (
        <motion.div
          initial={{ scaleX: 0 }}
          animate={{ scaleX: 1 }}
          style={{
            position: 'absolute',
            left: 0,
            top: 0,
            bottom: 0,
            width: '2px',
            background: 'var(--accent-cyan)',
            transformOrigin: 'top',
            boxShadow: 'var(--glow-cyan)',
          }}
        />
      )}

      {/* Online phase indicator bar */}
      {isOnline && !isActive && (
        <div style={{
          position: 'absolute',
          left: 0,
          top: 0,
          bottom: 0,
          width: '2px',
          background: 'var(--accent-green)',
          boxShadow: 'var(--glow-green)',
        }} />
      )}

      <div style={{ display: 'flex', alignItems: 'flex-start', gap: '10px' }}>
        {/* Status dot */}
        <div style={{ marginTop: '3px', flexShrink: 0, position: 'relative' }}>
          <motion.div
            animate={isPending ? { scale: [1, 1.4, 1], opacity: [1, 0.4, 1] } : {}}
            transition={{ duration: 1.2, repeat: Infinity }}
            style={{
              width: '8px',
              height: '8px',
              borderRadius: '50%',
              background: cfg.dot,
              boxShadow: cfg.glow,
              border: `1px solid ${cfg.ring}`,
            }}
          />
        </div>

        <div style={{ flex: 1, minWidth: 0 }}>
          {/* Header row */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '3px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span style={{ 
                fontSize: '10px', 
                fontWeight: 700, 
                color: 'var(--text-dim)',
                letterSpacing: '0.1em',
              }}>
                PH{service.phase}
              </span>
              <span style={{ 
                fontSize: '11px', 
                fontWeight: 700, 
                color: isOnline ? 'var(--accent-green)' : isActive ? 'var(--accent-cyan)' : 'var(--text-secondary)',
                letterSpacing: '0.08em',
              }}>
                {service.shortName}
              </span>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              {isOnline && service.latency && (
                <span style={{ fontSize: '9px', color: 'var(--text-dim)' }}>
                  {service.latency}ms
                </span>
              )}
              <span style={{
                fontSize: '9px',
                fontWeight: 700,
                letterSpacing: '0.1em',
                color: cfg.dot,
                textShadow: isOnline ? 'var(--glow-green)' : 'none',
              }}>
                {cfg.label}
              </span>
            </div>
          </div>

          {/* Description */}
          <p style={{ 
            fontSize: '10px', 
            color: 'var(--text-dim)', 
            lineHeight: 1.4,
            marginBottom: isOnline ? '6px' : '0',
          }}>
            {service.description}
          </p>

          {/* Metrics (when online) */}
          {isOnline && service.metrics && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              style={{
                display: 'flex',
                gap: '12px',
                flexWrap: 'wrap',
              }}
            >
              {Object.entries(service.metrics).slice(0, 3).map(([k, v]) => (
                <span key={k} style={{ fontSize: '9px', color: 'var(--text-dim)' }}>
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
          transition={{ duration: 1.5, repeat: Infinity, ease: 'linear' }}
          style={{
            position: 'absolute',
            inset: 0,
            background: 'linear-gradient(90deg, transparent, rgba(0,212,255,0.04), transparent)',
            pointerEvents: 'none',
          }}
        />
      )}
    </motion.div>
  );
}
