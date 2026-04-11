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
  currentLearnPhase: number;
  totalPhases: number;
}

const LOG_COLORS: Record<LogEntry['level'], string> = {
  info:    '#7ab0cc',
  warn:    '#ffaa00',
  error:   '#ff3355',
  success: '#00ff88',
  system:  '#00d4ff',
  cmd:     '#e8f4f8',
};

const SUGGESTIONS_BY_STATE: Record<string, { command: string; hint: string }[]> = {
  idle: [
    { command: 'deploy frontend', hint: 'Start Phase 1' },
    { command: 'deploy',          hint: 'Deploy all phases' },
    { command: 'status',          hint: 'System overview' },
    { command: 'help',            hint: 'All commands' },
  ],
  deploying: [
    { command: 'status', hint: 'Check progress' },
  ],
  running: [
    { command: 'health',  hint: 'Health checks' },
    { command: 'metrics', hint: 'View metrics' },
    { command: 'destroy', hint: 'Tear down all' },
  ],
  'tearing-down': [
    { command: 'status', hint: 'Check teardown' },
  ],
};

export function Terminal({
  logs, commandHistory, historyIndex, setHistoryIndex,
  onCommand, deploymentState, currentLearnPhase, totalPhases,
}: TerminalProps) {
  const [input, setInput] = useState('');
  const [autocomplete, setAutocomplete] = useState<string[]>([]);
  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const ALL_COMMANDS = [
    'help', 'clear', 'version', 'status',
    'deploy', 'destroy', 'health', 'logs', 'metrics',
    'next', 'prev', 'goto',
    'deploy frontend', 'deploy api', 'deploy dynamo', 'deploy oidc',
    'deploy terraform', 'deploy teardown', 'deploy integration',
  ];

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [logs]);

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      if (input.trim()) { onCommand(input); setInput(''); setAutocomplete([]); }
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      const i = Math.min(historyIndex + 1, commandHistory.length - 1);
      setHistoryIndex(i);
      setInput(commandHistory[i] || '');
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      const i = Math.max(historyIndex - 1, -1);
      setHistoryIndex(i);
      setInput(i === -1 ? '' : commandHistory[i] || '');
    } else if (e.key === 'Tab') {
      e.preventDefault();
      const match = ALL_COMMANDS.find(c => c.startsWith(input) && c !== input);
      if (match) setInput(match);
    } else if (e.key === 'Escape') {
      setAutocomplete([]);
    }
  };

  const handleChange = (val: string) => {
    setInput(val);
    if (val.length > 1) {
      setAutocomplete(ALL_COMMANDS.filter(c => c.startsWith(val) && c !== val).slice(0, 4));
    } else {
      setAutocomplete([]);
    }
  };

  const suggestions = SUGGESTIONS_BY_STATE[deploymentState] || SUGGESTIONS_BY_STATE.idle;

  return (
    <div style={{
      display: 'flex', flexDirection: 'column', height: '100%',
      background: 'var(--bg-void)', fontFamily: "'JetBrains Mono', monospace",
    }}>
      {/* Terminal header bar */}
      <div style={{
        padding: '8px 16px',
        borderBottom: '1px solid var(--border-dim)',
        display: 'flex', alignItems: 'center', gap: '10px',
        background: 'var(--bg-surface)', flexShrink: 0,
      }}>
        <div style={{ display: 'flex', gap: '6px' }}>
          {['#ff3355', '#ffaa00', '#00ff88'].map((c, i) => (
            <div key={i} style={{ width: '10px', height: '10px', borderRadius: '50%', background: c, opacity: 0.8 }} />
          ))}
        </div>
        <span style={{ fontSize: '12px', color: 'var(--text-dim)', letterSpacing: '0.08em', marginLeft: '4px' }}>
          TERMINAL  —  {deploymentState.toUpperCase()}  —  PH {currentLearnPhase}/{totalPhases}
        </span>
        <div style={{ flex: 1 }} />
        <span style={{ fontSize: '11px', color: 'var(--text-dim)' }}>TAB autocomplete  ·  ↑↓ history</span>
      </div>

      {/* Log output */}
      <div
        style={{
          flex: 1, overflowY: 'auto', padding: '14px 16px',
          display: 'flex', flexDirection: 'column', gap: '3px',
        }}
        onClick={() => inputRef.current?.focus()}
      >
        <AnimatePresence initial={false}>
          {logs.map((log) => (
            <motion.div
              key={log.id}
              initial={{ opacity: 0, y: 3 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.12 }}
              style={{
                display: 'flex', gap: '12px',
                fontSize: '13px', lineHeight: '1.55',
                color: LOG_COLORS[log.level],
                fontWeight: log.level === 'cmd' ? 600 : 400,
              }}
            >
              <span style={{ color: 'var(--text-dim)', flexShrink: 0, fontSize: '11px', marginTop: '2px', minWidth: '62px' }}>
                {log.timestamp.split(' ')[1]}
              </span>
              {/* Preserve whitespace for help text formatting */}
              <span style={{ wordBreak: 'break-word', whiteSpace: 'pre', fontFamily: "'JetBrains Mono', monospace" }}>
                {log.message}
              </span>
            </motion.div>
          ))}
        </AnimatePresence>
        <div ref={bottomRef} />
      </div>

      {/* Quick suggestions */}
      <div style={{
        padding: '8px 16px',
        borderTop: '1px solid var(--border-dim)',
        display: 'flex', gap: '6px', flexWrap: 'wrap', alignItems: 'center',
        background: 'var(--bg-surface)', flexShrink: 0,
      }}>
        <span style={{ fontSize: '11px', color: 'var(--text-dim)', marginRight: '2px' }}>QUICK:</span>
        {suggestions.map(({ command, hint }) => (
          <button
            key={command}
            onClick={() => onCommand(command)}
            title={hint}
            style={{
              padding: '3px 10px',
              background: 'transparent',
              border: '1px solid var(--border-dim)',
              borderRadius: '2px',
              color: 'var(--accent-cyan)',
              fontSize: '12px', cursor: 'pointer',
              fontFamily: "'JetBrains Mono', monospace",
              transition: 'all 0.15s ease',
            }}
            onMouseEnter={e => {
              (e.currentTarget).style.borderColor = 'var(--accent-cyan)';
              (e.currentTarget).style.background = 'rgba(0,212,255,0.06)';
            }}
            onMouseLeave={e => {
              (e.currentTarget).style.borderColor = 'var(--border-dim)';
              (e.currentTarget).style.background = 'transparent';
            }}
          >
            {command}
          </button>
        ))}
      </div>

      {/* Input row */}
      <div style={{
        padding: '12px 16px', borderTop: '1px solid var(--border-dim)',
        position: 'relative', background: 'var(--bg-surface)', flexShrink: 0,
      }}>
        {/* Autocomplete */}
        {autocomplete.length > 0 && (
          <div style={{
            position: 'absolute', bottom: '100%', left: '16px',
            background: 'var(--bg-panel)', border: '1px solid var(--border-glow)',
            borderRadius: '2px', overflow: 'hidden', zIndex: 10,
          }}>
            {autocomplete.map(c => (
              <div key={c}
                onClick={() => { setInput(c); setAutocomplete([]); inputRef.current?.focus(); }}
                style={{ padding: '6px 14px', fontSize: '13px', color: 'var(--text-secondary)', cursor: 'pointer' }}
                onMouseEnter={e => (e.currentTarget.style.background = 'rgba(0,212,255,0.08)')}
                onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
              >{c}</div>
            ))}
          </div>
        )}

        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <span style={{ color: 'var(--accent-cyan)', fontSize: '14px', flexShrink: 0 }}>ctrl-plane</span>
          <span style={{ color: 'var(--text-dim)', fontSize: '14px', flexShrink: 0 }}>~$</span>
          <input
            ref={inputRef}
            value={input}
            onChange={e => handleChange(e.target.value)}
            onKeyDown={handleKeyDown}
            autoFocus spellCheck={false} autoComplete="off"
            style={{
              flex: 1, background: 'transparent', border: 'none', outline: 'none',
              color: 'var(--text-primary)', fontSize: '14px',
              fontFamily: "'JetBrains Mono', monospace",
              caretColor: 'var(--accent-cyan)',
            }}
            placeholder="type a command..."
          />
          <span className="cursor-blink" style={{ color: 'var(--accent-cyan)', fontSize: '16px', lineHeight: 1 }}>▋</span>
        </div>
      </div>
    </div>
  );
}
