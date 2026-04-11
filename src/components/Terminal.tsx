import { useRef, useEffect, useState, type KeyboardEvent } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import type { LogEntry } from '../types';

interface TerminalProps {
  logs: LogEntry[];
  commandHistory: string[];
  historyIndex: number;
  setHistoryIndex: (i: number) => void;
  onCommand: (cmd: string) => void;
  deploymentState: string;
}

const LOG_COLORS: Record<LogEntry['level'], string> = {
  info:    '#6b9ab8',
  warn:    '#ffaa00',
  error:   '#ff3355',
  success: '#00ff88',
  system:  '#00d4ff',
  cmd:     '#e8f4f8',
};

const SUGGESTIONS_BY_STATE: Record<string, { command: string; hint: string }[]> = {
  idle: [
    { command: 'deploy', hint: 'Deploy full stack' },
    { command: 'deploy frontend', hint: 'Start Phase 1' },
    { command: 'status', hint: 'System overview' },
    { command: 'help', hint: 'All commands' },
  ],
  deploying: [
    { command: 'status', hint: 'Check progress' },
    { command: 'logs', hint: 'View all logs' },
  ],
  running: [
    { command: 'health', hint: 'Health checks' },
    { command: 'metrics', hint: 'View metrics' },
    { command: 'destroy', hint: 'Tear down all' },
    { command: 'status', hint: 'System overview' },
  ],
  'tearing-down': [
    { command: 'status', hint: 'Check teardown' },
    { command: 'logs', hint: 'View teardown logs' },
  ],
};

export function Terminal({ 
  logs, commandHistory, historyIndex, setHistoryIndex, onCommand, deploymentState}: TerminalProps) {
  const [input, setInput] = useState('');
  const [autocomplete, setAutocomplete] = useState<string[]>([]);
  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const ALL_COMMANDS = [
    'help', 'clear', 'version', 'status', 'deploy', 'destroy', 'health', 'logs', 'metrics',
    'deploy frontend', 'deploy api', 'deploy dynamo', 'deploy oidc', 'deploy terraform',
    'deploy teardown', 'deploy integration',
  ];

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [logs]);

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      if (input.trim()) {
        onCommand(input);
        setInput('');
        setAutocomplete([]);
      }
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      const nextIdx = Math.min(historyIndex + 1, commandHistory.length - 1);
      setHistoryIndex(nextIdx);
      setInput(commandHistory[nextIdx] || '');
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      const nextIdx = Math.max(historyIndex - 1, -1);
      setHistoryIndex(nextIdx);
      setInput(nextIdx === -1 ? '' : commandHistory[nextIdx] || '');
    } else if (e.key === 'Tab') {
      e.preventDefault();
      const match = ALL_COMMANDS.find(c => c.startsWith(input) && c !== input);
      if (match) setInput(match);
    } else if (e.key === 'Escape') {
      setAutocomplete([]);
    }
  };

  const handleInputChange = (val: string) => {
    setInput(val);
    if (val.length > 1) {
      const matches = ALL_COMMANDS.filter(c => c.startsWith(val) && c !== val);
      setAutocomplete(matches.slice(0, 4));
    } else {
      setAutocomplete([]);
    }
  };

  const suggestions = SUGGESTIONS_BY_STATE[deploymentState] || SUGGESTIONS_BY_STATE.idle;

  return (
    <div style={{ 
      display: 'flex', 
      flexDirection: 'column', 
      height: '100%',
      background: 'var(--bg-void)',
      fontFamily: "'JetBrains Mono', monospace",
    }}>
      {/* Terminal header */}
      <div style={{
        padding: '8px 14px',
        borderBottom: '1px solid var(--border-dim)',
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
        background: 'var(--bg-surface)',
        flexShrink: 0,
      }}>
        <div style={{ display: 'flex', gap: '5px' }}>
          {['#ff3355', '#ffaa00', '#00ff88'].map((c, i) => (
            <div key={i} style={{ width: '8px', height: '8px', borderRadius: '50%', background: c, opacity: 0.7 }} />
          ))}
        </div>
        <span style={{ fontSize: '10px', color: 'var(--text-dim)', letterSpacing: '0.1em', marginLeft: '4px' }}>
          CTRL-PLANE TERMINAL — {deploymentState.toUpperCase()}
        </span>
        <div style={{ flex: 1 }} />
        <span style={{ fontSize: '9px', color: 'var(--text-dim)' }}>TAB to autocomplete ↑↓ history</span>
      </div>

      {/* Log output */}
      <div style={{
        flex: 1,
        overflowY: 'auto',
        padding: '12px 14px',
        display: 'flex',
        flexDirection: 'column',
        gap: '2px',
      }}
        onClick={() => inputRef.current?.focus()}
      >
        <AnimatePresence initial={false}>
          {logs.map((log) => (
            <motion.div
              key={log.id}
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.15 }}
              style={{
                display: 'flex',
                gap: '10px',
                fontSize: '11px',
                lineHeight: '1.5',
                color: LOG_COLORS[log.level],
                fontWeight: log.level === 'cmd' ? 600 : 400,
              }}
            >
              <span style={{ color: 'var(--text-dim)', flexShrink: 0, fontSize: '10px', marginTop: '1px' }}>
                {log.timestamp.split(' ')[1]}
              </span>
              <span style={{ wordBreak: 'break-word' }}>{log.message}</span>
            </motion.div>
          ))}
        </AnimatePresence>
        <div ref={bottomRef} />
      </div>

      {/* Quick suggestions */}
      <div style={{
        padding: '6px 14px',
        borderTop: '1px solid var(--border-dim)',
        display: 'flex',
        gap: '6px',
        flexWrap: 'wrap',
        background: 'var(--bg-surface)',
        flexShrink: 0,
      }}>
        <span style={{ fontSize: '9px', color: 'var(--text-dim)', marginRight: '2px', alignSelf: 'center' }}>
          QUICK:
        </span>
        {suggestions.map(({ command, hint }) => (
          <button
            key={command}
            onClick={() => { onCommand(command); }}
            style={{
              padding: '2px 8px',
              background: 'transparent',
              border: '1px solid var(--border-dim)',
              borderRadius: '2px',
              color: 'var(--accent-cyan)',
              fontSize: '10px',
              cursor: 'pointer',
              fontFamily: "'JetBrains Mono', monospace",
              transition: 'all 0.15s ease',
            }}
            onMouseEnter={e => {
              (e.target as HTMLButtonElement).style.borderColor = 'var(--accent-cyan)';
              (e.target as HTMLButtonElement).style.background = 'rgba(0,212,255,0.05)';
            }}
            onMouseLeave={e => {
              (e.target as HTMLButtonElement).style.borderColor = 'var(--border-dim)';
              (e.target as HTMLButtonElement).style.background = 'transparent';
            }}
            title={hint}
          >
            {command}
          </button>
        ))}
      </div>

      {/* Input line */}
      <div style={{
        padding: '10px 14px',
        borderTop: '1px solid var(--border-dim)',
        position: 'relative',
        background: 'var(--bg-surface)',
        flexShrink: 0,
      }}>
        {/* Autocomplete dropdown */}
        {autocomplete.length > 0 && (
          <div style={{
            position: 'absolute',
            bottom: '100%',
            left: '14px',
            background: 'var(--bg-panel)',
            border: '1px solid var(--border-glow)',
            borderRadius: '2px',
            overflow: 'hidden',
            zIndex: 10,
          }}>
            {autocomplete.map(cmd => (
              <div
                key={cmd}
                onClick={() => { setInput(cmd); setAutocomplete([]); inputRef.current?.focus(); }}
                style={{
                  padding: '5px 12px',
                  fontSize: '11px',
                  color: 'var(--text-secondary)',
                  cursor: 'pointer',
                  transition: 'background 0.1s',
                }}
                onMouseEnter={e => (e.currentTarget.style.background = 'rgba(0,212,255,0.08)')}
                onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
              >
                {cmd}
              </div>
            ))}
          </div>
        )}

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span style={{ color: 'var(--accent-cyan)', fontSize: '12px', flexShrink: 0 }}>
            ctrl-plane
          </span>
          <span style={{ color: 'var(--text-dim)', fontSize: '12px', flexShrink: 0 }}>~$</span>
          <input
            ref={inputRef}
            value={input}
            onChange={e => handleInputChange(e.target.value)}
            onKeyDown={handleKeyDown}
            autoFocus
            spellCheck={false}
            autoComplete="off"
            style={{
              flex: 1,
              background: 'transparent',
              border: 'none',
              outline: 'none',
              color: 'var(--text-primary)',
              fontSize: '12px',
              fontFamily: "'JetBrains Mono', monospace",
              caretColor: 'var(--accent-cyan)',
            }}
            placeholder="type a command..."
          />
          <span
            className="cursor-blink"
            style={{ color: 'var(--accent-cyan)', fontSize: '14px', lineHeight: 1 }}
          >
            ▋
          </span>
        </div>
      </div>
    </div>
  );
}
