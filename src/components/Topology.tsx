import { motion } from 'framer-motion';
import type { Service } from '../types';

interface TopologyProps {
  services: Service[];
  activePhase: number;
}

const PHASE_COLORS: Record<string, string> = {
  online: '#00ff88',
  pending: '#ffaa00',
  offline: '#2a4a60',
  error: '#ff3355',
  stopping: '#aa44ff',
};

export function Topology({ services, activePhase }: TopologyProps) {
  const onlineCount = services.filter(s => s.status === 'online').length;
  const total = services.length;
  const progress = total > 0 ? (onlineCount / total) * 100 : 0;

  return (
    <div style={{ 
      padding: '16px', 
      height: '100%',
      display: 'flex',
      flexDirection: 'column',
      gap: '12px',
    }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <span style={{ fontSize: '9px', color: 'var(--text-dim)', letterSpacing: '0.15em' }}>
          DEPLOYMENT TOPOLOGY
        </span>
        <span style={{ fontSize: '9px', color: 'var(--text-secondary)' }}>
          {onlineCount}/{total} ONLINE
        </span>
      </div>

      {/* Progress bar */}
      <div style={{
        height: '2px',
        background: 'var(--border-dim)',
        borderRadius: '1px',
        overflow: 'hidden',
      }}>
        <motion.div
          animate={{ width: `${progress}%` }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
          style={{
            height: '100%',
            background: progress === 100 ? 'var(--accent-green)' : 'var(--accent-cyan)',
            boxShadow: progress > 0 ? `0 0 8px ${progress === 100 ? 'var(--accent-green)' : 'var(--accent-cyan)'}` : 'none',
          }}
        />
      </div>

      {/* Phase nodes */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '4px', justifyContent: 'space-between' }}>
        {services.map((svc, i) => {
          const color = PHASE_COLORS[svc.status];
          const isActive = activePhase === svc.phase;
          const isOnline = svc.status === 'online';
          const isPending = svc.status === 'pending' || svc.status === 'stopping';
          
          return (
            <div key={svc.id} style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              {/* Connection line to next */}
              <div style={{ 
                display: 'flex', 
                flexDirection: 'column', 
                alignItems: 'center',
                width: '20px',
                flexShrink: 0,
              }}>
                <motion.div
                  animate={isPending ? { opacity: [1, 0.2, 1] } : {}}
                  transition={{ duration: 1, repeat: Infinity }}
                  style={{
                    width: '16px',
                    height: '16px',
                    border: `1px solid ${color}`,
                    borderRadius: '2px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    background: isOnline ? `${color}20` : 'transparent',
                    boxShadow: isOnline || isPending ? `0 0 8px ${color}50` : 'none',
                    transition: 'all 0.3s ease',
                  }}
                >
                  <div style={{
                    width: '5px',
                    height: '5px',
                    borderRadius: '1px',
                    background: color,
                    opacity: isOnline ? 1 : 0.5,
                  }} />
                </motion.div>
                {i < services.length - 1 && (
                  <div style={{ 
                    width: '1px', 
                    height: '8px', 
                    background: isOnline ? `${color}60` : 'var(--border-dim)',
                    transition: 'background 0.5s ease',
                  }} />
                )}
              </div>

              {/* Info */}
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <span style={{ 
                    fontSize: '10px', 
                    fontWeight: 600,
                    color: isActive ? 'var(--accent-cyan)' : isOnline ? color : 'var(--text-secondary)',
                    transition: 'color 0.3s ease',
                  }}>
                    {svc.shortName}
                  </span>
                  <span style={{ fontSize: '9px', color: 'var(--text-dim)' }}>
                    PH{svc.phase}
                  </span>
                </div>

                {/* Dependency flow dots */}
                {svc.dependencies.length > 0 && (
                  <div style={{ display: 'flex', gap: '3px', marginTop: '2px' }}>
                    {svc.dependencies.map(dep => {
                      const depSvc = services.find(s => s.id === dep);
                      return (
                        <span key={dep} style={{ 
                          fontSize: '8px', 
                          color: depSvc?.status === 'online' ? 'var(--accent-green)' : 'var(--text-dim)',
                          transition: 'color 0.3s ease',
                        }}>
                          ←{depSvc?.shortName}
                        </span>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Status pill */}
              <motion.span
                animate={isPending ? { opacity: [1, 0.4, 1] } : {}}
                transition={{ duration: 1.2, repeat: Infinity }}
                style={{
                  fontSize: '8px',
                  fontWeight: 700,
                  letterSpacing: '0.08em',
                  color: color,
                  flexShrink: 0,
                }}
              >
                {svc.status.toUpperCase()}
              </motion.span>
            </div>
          );
        })}
      </div>

      {/* AWS Region indicator */}
      <div style={{
        padding: '8px',
        border: '1px solid var(--border-dim)',
        borderRadius: '2px',
        background: 'rgba(0,0,0,0.3)',
      }}>
        <div style={{ fontSize: '9px', color: 'var(--text-dim)', letterSpacing: '0.1em', marginBottom: '4px' }}>
          DEPLOYMENT TARGET
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <span style={{ fontSize: '10px', color: 'var(--text-secondary)' }}>AWS us-east-1</span>
          <span style={{ fontSize: '10px', color: onlineCount > 0 ? 'var(--accent-green)' : 'var(--text-dim)' }}>
            {onlineCount > 0 ? '● ACTIVE' : '○ STANDBY'}
          </span>
        </div>
      </div>
    </div>
  );
}
