import { motion } from 'framer-motion';
import type { Service } from '../types';

interface TopologyProps {
  services: Service[];
  activePhase: number;
  currentLearnPhase: number;
  onSelectPhase: (phase: number) => void;
}

const STATUS_COLORS: Record<string, string> = {
  online:   '#00ff88',
  pending:  '#ffaa00',
  offline:  '#3a6080',
  error:    '#ff3355',
  stopping: '#cc55ff',
};

export function Topology({ services, activePhase, currentLearnPhase, onSelectPhase }: TopologyProps) {
  const onlineCount = services.filter(s => s.status === 'online').length;
  const total = services.length;
  const progress = total > 0 ? (onlineCount / total) * 100 : 0;

  return (
    <div style={{ padding: '16px', height: '100%', display: 'flex', flexDirection: 'column', gap: '10px' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <span style={{ fontSize: '11px', color: 'var(--text-dim)', letterSpacing: '0.12em', fontWeight: 600 }}>
          PHASES
        </span>
        <span style={{ fontSize: '11px', color: 'var(--text-secondary)', fontWeight: 600 }}>
          {onlineCount}/{total}
        </span>
      </div>

      {/* Progress bar */}
      <div style={{ height: '3px', background: 'var(--border-dim)', borderRadius: '2px', overflow: 'hidden' }}>
        <motion.div
          animate={{ width: `${progress}%` }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
          style={{
            height: '100%',
            background: progress === 100 ? 'var(--accent-green)' : 'var(--accent-cyan)',
            boxShadow: progress > 0 ? `0 0 8px ${progress === 100 ? 'rgba(0,255,136,0.6)' : 'rgba(0,212,255,0.6)'}` : 'none',
          }}
        />
      </div>

      {/* Phase nodes */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '2px', overflowY: 'auto' }}>
        {services.map((svc, i) => {
          const color = STATUS_COLORS[svc.status];
          const isActive = activePhase === svc.phase;
          const isCurrent = currentLearnPhase === svc.phase;
          const isOnline = svc.status === 'online';
          const isPending = svc.status === 'pending' || svc.status === 'stopping';

          return (
            <div key={svc.id}>
              <motion.div
                onClick={() => onSelectPhase(svc.phase)}
                whileHover={{ background: 'rgba(0,212,255,0.05)' }}
                style={{
                  display: 'flex', alignItems: 'center', gap: '10px',
                  padding: '7px 8px', borderRadius: '2px',
                  background: isCurrent ? 'rgba(0,212,255,0.06)' : 'transparent',
                  border: `1px solid ${isCurrent ? 'rgba(0,212,255,0.3)' : 'transparent'}`,
                  cursor: 'pointer', transition: 'all 0.2s ease',
                }}
              >
                {/* Node + connector */}
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: '18px', flexShrink: 0 }}>
                  <motion.div
                    animate={isPending ? { opacity: [1, 0.3, 1] } : {}}
                    transition={{ duration: 1, repeat: Infinity }}
                    style={{
                      width: '14px', height: '14px',
                      border: `1px solid ${color}`,
                      borderRadius: '2px',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      background: isOnline ? `rgba(${isOnline ? '0,255,136' : '0,212,255'},0.12)` : 'transparent',
                      boxShadow: isOnline ? `0 0 8px ${color}80, inset 0 0 6px ${color}20`
                        : isPending ? `0 0 8px ${color}60` : 'none',
                      transition: 'all 0.3s ease',
                    }}
                  >
                    <div style={{
                      width: '4px', height: '4px', borderRadius: '1px',
                      background: color,
                      boxShadow: isOnline ? `0 0 4px ${color}` : 'none',
                    }} />
                  </motion.div>
                  {i < services.length - 1 && (
                    <div style={{
                      width: '1px', height: '10px',
                      background: isOnline ? `${color}70` : 'var(--border-dim)',
                      transition: 'background 0.5s ease',
                    }} />
                  )}
                </div>

                {/* Info */}
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <span style={{
                      fontSize: '12px', fontWeight: 700,
                      color: isCurrent ? 'var(--accent-cyan)'
                        : isOnline ? color
                        : isActive ? 'var(--accent-cyan)'
                        : 'var(--text-secondary)',
                      transition: 'color 0.3s ease',
                    }}>
                      {svc.shortName}
                    </span>
                    <span style={{ fontSize: '10px', color: 'var(--text-dim)' }}>PH{svc.phase}</span>
                  </div>
                  {svc.dependencies.length > 0 && (
                    <div style={{ display: 'flex', gap: '3px', marginTop: '1px' }}>
                      {svc.dependencies.map(dep => {
                        const d = services.find(s => s.id === dep);
                        return (
                          <span key={dep} style={{
                            fontSize: '10px',
                            color: d?.status === 'online' ? 'var(--accent-green)' : 'var(--text-dim)',
                            transition: 'color 0.3s ease',
                          }}>←{d?.shortName}</span>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Status label */}
                <motion.span
                  animate={isPending ? { opacity: [1, 0.4, 1] } : {}}
                  transition={{ duration: 1.2, repeat: Infinity }}
                  style={{
                    fontSize: '9px', fontWeight: 700, letterSpacing: '0.08em',
                    color: color, flexShrink: 0,
                    textShadow: isOnline ? `0 0 8px ${color}` : 'none',
                  }}
                >
                  {svc.status === 'offline' ? '—' : svc.status.toUpperCase()}
                </motion.span>
              </motion.div>
            </div>
          );
        })}
      </div>

      {/* Target info */}
      <div style={{
        padding: '10px', border: '1px solid var(--border-dim)', borderRadius: '2px',
        background: 'rgba(0,0,0,0.3)', flexShrink: 0,
      }}>
        <div style={{ fontSize: '10px', color: 'var(--text-dim)', letterSpacing: '0.1em', marginBottom: '5px' }}>TARGET</div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>AWS us-east-1</span>
          <span style={{ fontSize: '12px', color: onlineCount > 0 ? 'var(--accent-green)' : 'var(--text-dim)', fontWeight: 600 }}>
            {onlineCount > 0 ? '● ACTIVE' : '○ STANDBY'}
          </span>
        </div>
      </div>
    </div>
  );
}
