# CTRL-PLANE — Maintenance & Update Guide

> This document is the single reference for understanding how the UI is structured, how data flows between pieces, and exactly where to go when you need to change anything — from a color to a new CLI command to a new service phase.

---

## Table of Contents

1. [Mental Model — How the App Works](#1-mental-model)
2. [File Map — What Lives Where](#2-file-map)
3. [Data Flow Diagram](#3-data-flow-diagram)
4. [Design System — Colors, Fonts, Spacing](#4-design-system)
5. [Adding or Editing a Service Phase](#5-adding-or-editing-a-service-phase)
6. [Editing Deploy Log Sequences](#6-editing-deploy-log-sequences)
7. [Adding or Editing CLI Commands](#7-adding-or-editing-cli-commands)
8. [Updating the Quick-Command Buttons](#8-updating-the-quick-command-buttons)
9. [Updating the Layout](#9-updating-the-layout)
10. [Component Reference](#10-component-reference)
11. [Updating Animations](#11-updating-animations)
12. [Connecting to a Real Backend](#12-connecting-to-a-real-backend)
13. [Common Tasks — Quick Reference](#13-common-tasks-quick-reference)
14. [TypeScript Types Reference](#14-typescript-types-reference)

---

## 1. Mental Model

The app has **three layers** that you should keep distinct in your mind:

```
┌─────────────────────────────────────────────────┐
│  LAYER 1 — DATA (what exists)                   │
│  src/types.ts    — shape of everything          │
│  src/data.ts     — the actual content           │
└─────────────────────────────────────────────────┘
                        ↓ feeds into
┌─────────────────────────────────────────────────┐
│  LAYER 2 — STATE (what's happening)             │
│  src/useSystemState.ts — the brain              │
│  Owns: services[], logs[], deploymentState      │
│  Handles: all commands, deploy/destroy logic    │
└─────────────────────────────────────────────────┘
                        ↓ renders via
┌─────────────────────────────────────────────────┐
│  LAYER 3 — UI (what you see)                    │
│  src/App.tsx          — layout shell            │
│  src/components/      — individual panels       │
│  src/index.css        — design tokens           │
└─────────────────────────────────────────────────┘
```

**The golden rule:** data flows in one direction. `useSystemState` is the only place that mutates anything. Components receive props and render — they never hold their own service state.

---

## 2. File Map

```
control-plane/
├── index.html                    Entry point HTML
├── vite.config.ts                Vite + Tailwind plugin config
├── src/
│   ├── main.tsx                  React root mount — rarely touched
│   ├── index.css                 ★ Design tokens, global styles, animations
│   ├── types.ts                  ★ All TypeScript interfaces and union types
│   ├── data.ts                   ★ Service definitions, log sequences, help text
│   ├── useSystemState.ts         ★ Core state machine and command processor
│   ├── App.tsx                   ★ Layout grid, MetricsPanel, StatusBar
│   └── components/
│       ├── Header.tsx            ★ Top bar, DEPLOY/DESTROY buttons, phase indicators
│       ├── ServiceCard.tsx       ★ Individual phase health card
│       ├── Terminal.tsx          ★ CLI terminal, autocomplete, quick buttons
│       └── Topology.tsx          ★ Left panel: phase dependency graph
```

Files marked ★ are the ones you'll edit. `main.tsx` and `vite.config.ts` should rarely need changes.

---

## 3. Data Flow Diagram

```
src/data.ts
  INITIAL_SERVICES ──────────────────→ useSystemState
  DEPLOY_SEQUENCES ──────────────────→ useSystemState (used inside deployPhase())
  SYSTEM_BOOT_LOGS ──────────────────→ useSystemState (initial logs state)
  HELP_TEXT ─────────────────────────→ useSystemState (printed on `help` command)

useSystemState (hook)
  services[]     ──→ App → Header (mini indicators)
                 ──→ App → ServiceCard (health cards grid)
                 ──→ App → Topology (dependency graph)
                 ──→ App → MetricsPanel (right panel)
  logs[]         ──→ App → Terminal (log output)
  deploymentState──→ App → Header (state display + button disabled logic)
                 ──→ App → Terminal (quick-command suggestions)
                 ──→ App → StatusBar
  activePhase    ──→ App → ServiceCard (which card gets cyan highlight)
                 ──→ App → Topology (which node is active)
  commandHistory ──→ App → Terminal (↑↓ history navigation)

User actions
  Header: DEPLOY ALL button ─→ useSystemState.deployAll()
  Header: DESTROY button    ─→ useSystemState.destroyAll()
  Terminal: enter command   ─→ useSystemState.processCommand(input)
  Terminal: quick button    ─→ useSystemState.processCommand(command)
```

---

## 4. Design System

All visual values live in CSS custom properties in **`src/index.css`**. Never hardcode colors in components — always reference a variable.

### Color Palette

| Variable | Value | Used For |
|---|---|---|
| `--bg-void` | `#020408` | Page background |
| `--bg-surface` | `#060d14` | Panel backgrounds (header, sidebar) |
| `--bg-panel` | `#0a1520` | Card/widget interiors |
| `--bg-panel-hover` | `#0f1e2e` | Hover states on panels |
| `--border-dim` | `#112233` | Default borders |
| `--border-glow` | `#1a3a5c` | Hover/active borders |
| `--accent-cyan` | `#00d4ff` | Primary active color, cursor, highlights |
| `--accent-cyan-dim` | `#0099bb` | Softer cyan for secondary active |
| `--accent-green` | `#00ff88` | ONLINE / success state |
| `--accent-green-dim` | `#00cc66` | Softer green |
| `--accent-red` | `#ff3355` | ERROR / destroy state |
| `--accent-amber` | `#ffaa00` | PENDING / warning state |
| `--accent-purple` | `#aa44ff` | STOPPING state |
| `--text-primary` | `#e8f4f8` | Main readable text |
| `--text-secondary` | `#6b9ab8` | Labels, secondary info |
| `--text-dim` | `#2a4a60` | Muted labels, timestamps |
| `--text-terminal` | `#00d4ff` | Terminal prompt text (alias for cyan) |

### Glow Effects (box-shadow values)

| Variable | Used For |
|---|---|
| `--glow-cyan` | `0 0 20px rgba(0,212,255,0.3)` — active elements |
| `--glow-green` | `0 0 20px rgba(0,255,136,0.3)` — online services |
| `--glow-red` | `0 0 20px rgba(255,51,85,0.3)` — errors |

### Fonts

- **`JetBrains Mono`** — everything. The entire UI uses this as the base font. Set on `body` in `index.css`.
- **`Syne`** — used only for the `CTRL-PLANE` logotype in `Header.tsx`. Apply with `fontFamily: "'Syne', sans-serif"`.

### Changing the Color Theme

To retheme the entire app, only edit the `:root` block in `src/index.css`. Every component inherits from there.

### CSS Utility Classes

These are global classes available to any component:

| Class | Effect |
|---|---|
| `.scanline` | CRT scanline overlay (fixed, full screen) |
| `.noise` | Subtle film grain overlay (fixed, full screen) |
| `.grid-bg` | Dot/grid background pattern |
| `.cursor-blink` | Blinking cursor animation |
| `.status-online/offline/pending/error` | Color shortcuts for status text |
| `.panel-border` | Standard bordered panel with hover transition |
| `.panel-border.active` | Cyan-bordered active panel variant |
| `.corner-bracket` | Adds corner bracket decorations via `::before`/`::after` |

---

## 5. Adding or Editing a Service Phase

All service configuration lives in **`src/data.ts`** inside `INITIAL_SERVICES`.

### Structure of one service entry

```ts
{
  id: 'my-service',          // PhaseId — must also be added to types.ts
  name: 'My Service',        // Full display name (used in Header, ServiceCard title)
  shortName: 'MY SVC',       // Uppercase abbreviation (used in Topology, MetricsPanel)
  description: '...',        // One-line description shown on the card
  phase: 8,                  // Phase number (sequential, used for ordering + display)
  status: 'offline',         // Always start as 'offline'
  dependencies: ['integration'], // Array of PhaseId values this service needs first
  metrics: {                 // Up to 3 key:value pairs shown when online
    key1: 'value',
    key2: 'value',
    key3: 'value',
  },
}
```

### Step-by-step: Add a new phase

**Step 1 — Register the PhaseId in `src/types.ts`**

```ts
export type PhaseId =
  | 'frontend'
  | 'api-gateway'
  | 'dynamodb'
  | 'oidc'
  | 'terraform'
  | 'teardown'
  | 'integration'
  | 'my-service';   // ← add here
```

**Step 2 — Add the service object in `src/data.ts`**

Append to the `INITIAL_SERVICES` array. Keep `phase` numbers sequential.

**Step 3 — Add a deploy sequence in `src/data.ts`**

Inside `DEPLOY_SEQUENCES`, add a key matching the service `id`:

```ts
'my-service': [
  ['info',    'Initializing Phase 8 — My Service...'],
  ['info',    'Doing something...'],
  ['success', '✓ My Service ONLINE'],
],
```

Each entry is `[logLevel, message]`. Valid log levels: `info`, `warn`, `error`, `success`, `system`.

**Step 4 — Add CLI aliases in `src/useSystemState.ts`**

Find `PHASE_NAME_MAP` near the top of the file and add shorthand aliases:

```ts
const PHASE_NAME_MAP: Record<string, PhaseId> = {
  // ...existing entries...
  'my-service': 'my-service',
  mysvc: 'my-service',     // shorthand alias
};
```

That's it. The service card, topology node, metrics panel row, and status bar all update automatically.

### Editing an existing service

- **Change the display name:** edit `name` or `shortName` in `INITIAL_SERVICES`
- **Change the description:** edit `description` in `INITIAL_SERVICES`
- **Change what metrics show:** edit the `metrics` object (max 3 shown; keys become labels)
- **Change dependencies:** edit the `dependencies` array — the Topology component renders these automatically

---

## 6. Editing Deploy Log Sequences

Each phase has a scripted sequence of log lines that play when it deploys. These are in **`src/data.ts`** inside `DEPLOY_SEQUENCES`.

```ts
export const DEPLOY_SEQUENCES: Record<string, string[][]> = {
  'my-service': [
    ['info',    'First log line'],
    ['warn',    'A warning line'],
    ['success', 'A green success line'],
    ['error',   'A red error line (rare)'],
  ],
};
```

### Timing

Each log line has a random delay of `400–1000ms` before it prints. This is controlled in `useSystemState.ts` inside `deployPhase()`:

```ts
await new Promise(r => setTimeout(r, 400 + Math.random() * 600));
```

To make deploys faster, lower those numbers. To make them feel more deliberate, raise them.

### Boot messages

The messages printed when the app first loads are in `SYSTEM_BOOT_LOGS` in `src/data.ts`. Edit the `message` strings to change the splash text.

---

## 7. Adding or Editing CLI Commands

All command logic lives in **`src/useSystemState.ts`** inside the `processCommand` function. It uses a `switch` statement on the command keyword.

### Adding a new command

Find the `switch (cmd)` block and add a new case before `default`:

```ts
case 'ping': {
  const target = args[0] || 'all';
  addLog('info', `Pinging ${target}...`);
  await new Promise(r => setTimeout(r, 500));
  addLog('success', `Pong from ${target} — 12ms`);
  break;
}
```

The `addLog` function signature:
```ts
addLog(level: 'info' | 'warn' | 'error' | 'success' | 'system' | 'cmd', message: string, service?: PhaseId)
```

The optional `service` argument tags the log entry with a phase ID (used by the `logs <service>` filter command).

### Editing the help text

The `help` command prints `HELP_TEXT` from `src/data.ts`. Edit the string there — it's plain text with spacing for alignment.

### Editing command aliases

The `PHASE_NAME_MAP` object at the top of `useSystemState.ts` maps user-typed shorthand to canonical `PhaseId` values. Add entries here to support new aliases (e.g. `'gw': 'api-gateway'`).

### Accessing state inside a command

Inside any command case, you have access to these from the surrounding `useCallback` closure:

| Variable | What it is |
|---|---|
| `services` | Current `Service[]` array with live statuses |
| `deploymentState` | `'idle' \| 'deploying' \| 'running' \| 'tearing-down' \| 'error'` |
| `logs` | Current `LogEntry[]` (read-only in commands) |
| `addLog(...)` | Write a line to the terminal |
| `setServiceStatus(id, status, extra?)` | Mutate a service's status |
| `deployPhase(id)` | Run the full deploy sequence for one phase |
| `deployAll()` | Run all phases sequentially |
| `destroyAll()` | Tear down all phases in reverse |

---

## 8. Updating the Quick-Command Buttons

These are the one-click suggestion buttons shown above the terminal input. They change based on `deploymentState`. They live in **`src/components/Terminal.tsx`** in the `SUGGESTIONS_BY_STATE` object near the top of the file.

```ts
const SUGGESTIONS_BY_STATE: Record<string, { command: string; hint: string }[]> = {
  idle: [
    { command: 'deploy',          hint: 'Deploy full stack' },
    { command: 'deploy frontend', hint: 'Start Phase 1' },
    { command: 'status',          hint: 'System overview' },
    { command: 'help',            hint: 'All commands' },
  ],
  deploying: [
    { command: 'status', hint: 'Check progress' },
    { command: 'logs',   hint: 'View all logs' },
  ],
  running: [
    { command: 'health',   hint: 'Health checks' },
    { command: 'metrics',  hint: 'View metrics' },
    { command: 'destroy',  hint: 'Tear down all' },
    { command: 'status',   hint: 'System overview' },
  ],
  'tearing-down': [
    { command: 'status', hint: 'Check teardown' },
    { command: 'logs',   hint: 'View teardown logs' },
  ],
};
```

- `command` — the string sent to `processCommand()` when clicked
- `hint` — shown as the button's `title` tooltip on hover

Add or remove entries freely. There's no limit, though more than ~5 per state starts feeling crowded.

---

## 9. Updating the Layout

The main layout is a **CSS grid** defined in **`src/App.tsx`** inside the `App` function.

### Three-column grid

```tsx
<div style={{
  flex: 1,
  display: 'grid',
  gridTemplateColumns: '220px 1fr 280px',  // ← column widths
  overflow: 'hidden',
}}>
  {/* Column 1: Topology */}
  {/* Column 2: Service cards + Terminal */}
  {/* Column 3: MetricsPanel */}
</div>
```

- **Topology column (220px):** Change the first value to resize the left panel
- **Center column (1fr):** Flexible — takes remaining space
- **Metrics column (280px):** Change the third value to resize the right panel

### Service cards grid

Inside the center column, cards are laid out in a 2-column grid:

```tsx
<div style={{
  display: 'grid',
  gridTemplateColumns: 'repeat(2, 1fr)',  // ← change to 3 for 3 columns
  gap: '6px',
  maxHeight: '45%',   // ← controls split between cards and terminal
}}>
```

To change how much vertical space the cards take vs. the terminal, adjust `maxHeight: '45%'`.

### Status bar

The bottom status bar is a flex row in `App.tsx` at the bottom of the main `return`. Edit `StatusItem` entries there to add/remove/rename status bar items.

### MetricsPanel and its sub-components

`MetricsPanel`, `MetricBox`, and `StatusItem` are all defined directly in `App.tsx` (not in separate files). If they grow complex enough to warrant extraction, move them to `src/components/MetricsPanel.tsx` and import accordingly.

---

## 10. Component Reference

### `Header.tsx`
**Props:** `services`, `deploymentState`, `onDeploy`, `onDestroy`

**What to edit here:**
- The DEPLOY ALL / DESTROY button labels and styles — find `ActionButton` at the bottom of the file
- The mini phase indicator bars in the header — the `.map()` over `services` around line 70
- The system health label logic (`NOMINAL / OFFLINE / DEPLOYING / PARTIAL`) — the `systemHealth` variable
- The animated logo square — the `motion.div` with the spinning border

**What it does NOT own:** No state. Pure display based on props.

---

### `ServiceCard.tsx`
**Props:** `service` (single `Service` object), `isActive` (boolean), `index` (for stagger delay)

**What to edit here:**
- Status colors: `STATUS_CONFIG` object at the top — maps each `ServiceStatus` to dot color, ring color, and glow
- Card layout: the inner flex structure
- Metrics display: the section that renders `service.metrics` entries (shows max 3 keys)
- The pending shimmer animation: the `motion.div` at the bottom of the card with `animate={{ x: ['-100%', '200%'] }}`
- The left-edge status bar (the 2px colored strip): conditionally rendered based on `isOnline` / `isActive`

---

### `Terminal.tsx`
**Props:** `logs`, `commandHistory`, `historyIndex`, `setHistoryIndex`, `onCommand`, `deploymentState`

**What to edit here:**
- Log line colors: `LOG_COLORS` object at the top — maps log level to hex color
- Quick-command suggestions: `SUGGESTIONS_BY_STATE` object (see section 8)
- Autocomplete command list: `ALL_COMMANDS` array inside the component
- Terminal header text: the `<span>` showing `CTRL-PLANE TERMINAL — {deploymentState}`
- Input prompt text: the `ctrl-plane ~$` prompt near the bottom
- Tab completion hint text: the `<span>` in the terminal header right side

**Keyboard shortcuts handled:**
- `Enter` — submit command
- `ArrowUp/Down` — navigate history
- `Tab` — autocomplete
- `Escape` — clear autocomplete dropdown

---

### `Topology.tsx`
**Props:** `services`, `activePhase`

**What to edit here:**
- Node colors: `PHASE_COLORS` object at the top — maps `ServiceStatus` to hex color
- Progress bar: the `motion.div` that animates `width` based on `progress`
- Dependency arrows: the `←{depSvc?.shortName}` labels under each node
- The "DEPLOYMENT TARGET" box at the bottom — hardcoded AWS region, edit the string directly
- Node shape: currently `borderRadius: '2px'` squares — change for circles or other shapes

---

## 11. Updating Animations

All animations use **Framer Motion**. The pattern throughout the codebase is:

```tsx
<motion.div
  animate={{ opacity: [1, 0.3, 1] }}   // keyframe array
  transition={{ duration: 1, repeat: Infinity }}
>
```

### Common animation patterns used

| Effect | Location | How to change |
|---|---|---|
| Card entrance stagger | `ServiceCard.tsx` — `initial/animate` on root div | Change `delay: index * 0.05` |
| Pending shimmer sweep | `ServiceCard.tsx` — bottom `motion.div` | Change `duration: 1.5` in transition |
| Status dot pulse | `ServiceCard.tsx` — the 8px dot | Change `scale: [1, 1.4, 1]` values |
| Header logo spin | `Header.tsx` — the logo square | Change `transition={{ duration: 2 }}` |
| Progress bar sweep | `Header.tsx` — bottom bar | Change `duration: 2` |
| Log entry slide-in | `Terminal.tsx` — `motion.div` per log | Change `y: 4` initial or `duration: 0.15` |
| Topology node pulse | `Topology.tsx` — node `motion.div` | Change `opacity: [1, 0.2, 1]` values |
| Status dot blink | `App.tsx` — bottom-right dot | Change `opacity: [1, 0, 1]` transition |

### Disabling animations (performance / preference)

To kill all animations, wrap the app in Framer Motion's `MotionConfig`:

```tsx
// src/main.tsx
import { MotionConfig } from 'framer-motion';

<MotionConfig reducedMotion="always">
  <App />
</MotionConfig>
```

This respects the OS `prefers-reduced-motion` setting automatically if you use `"user"` instead of `"always"`.

---

## 12. Connecting to a Real Backend

The app is fully simulated. When you're ready to wire it to real AWS infrastructure, the changes are isolated to **`src/useSystemState.ts`**.

### Replace simulated deploy with real API call

Currently `deployPhase()` just plays a scripted log sequence with `setTimeout` delays. To call a real API instead:

```ts
const deployPhase = useCallback(async (serviceId: PhaseId): Promise<boolean> => {
  setServiceStatus(serviceId, 'pending');

  try {
    // Replace this block with your real fetch:
    const res = await fetch(`${import.meta.env.VITE_API_BASE}/deploy`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ phase: serviceId }),
    });
    const data = await res.json();

    if (!res.ok) {
      addLog('error', `Deploy failed: ${data.message}`, serviceId);
      setServiceStatus(serviceId, 'error');
      return false;
    }

    addLog('success', `✓ ${serviceId} deployed`, serviceId);
    setServiceStatus(serviceId, 'online', { latency: data.latency });
    return true;
  } catch (err) {
    addLog('error', `Network error: ${String(err)}`, serviceId);
    setServiceStatus(serviceId, 'error');
    return false;
  }
}, [setServiceStatus, addLog]);
```

Add `VITE_API_BASE=https://your-api-url` to a `.env` file at the project root.

### Polling for real status

To poll the backend for live service status, add a `useEffect` in `App.tsx`:

```ts
useEffect(() => {
  const interval = setInterval(async () => {
    const res = await fetch(`${import.meta.env.VITE_API_BASE}/status`);
    const data = await res.json();
    // call setServiceStatus for each service based on data
  }, 5000);
  return () => clearInterval(interval);
}, []);
```

---

## 13. Common Tasks — Quick Reference

| Task | File | What to change |
|---|---|---|
| Rename a service | `src/data.ts` | `name` and/or `shortName` in `INITIAL_SERVICES` |
| Add a new phase | `src/types.ts` + `src/data.ts` + `src/useSystemState.ts` | See section 5 |
| Change deploy log messages | `src/data.ts` | `DEPLOY_SEQUENCES[serviceId]` array |
| Change deploy speed | `src/useSystemState.ts` | `setTimeout(r, 400 + Math.random() * 600)` in `deployPhase()` |
| Add a CLI command | `src/useSystemState.ts` | Add `case 'mycommand':` in `processCommand()` |
| Edit the help text | `src/data.ts` | `HELP_TEXT` string |
| Add quick-command buttons | `src/components/Terminal.tsx` | `SUGGESTIONS_BY_STATE` object |
| Change a color | `src/index.css` | Edit the CSS variable in `:root` |
| Change fonts | `src/index.css` | Edit `@import` URL and `font-family` on `body` |
| Resize left/right panels | `src/App.tsx` | `gridTemplateColumns` in the 3-column grid |
| Change cards-to-terminal split | `src/App.tsx` | `maxHeight: '45%'` on the service cards wrapper |
| Change status bar items | `src/App.tsx` | `<StatusItem>` elements at the bottom of `App()` |
| Edit metrics panel numbers | `src/App.tsx` | `<MetricBox>` elements inside `MetricsPanel` |
| Change the stack info list | `src/App.tsx` | The `[['IaC', 'Terraform'], ...]` array in `MetricsPanel` |
| Change logo text | `src/components/Header.tsx` | The `CTRL-PLANE` and subtitle `<span>` elements |
| Disable CRT scanlines | `src/App.tsx` | Remove `<div className="scanline" />` |
| Disable noise texture | `src/App.tsx` | Remove `<div className="noise" />` |
| Disable grid background | `src/App.tsx` | Remove `<div className="grid-bg" .../>` |
| Change teardown timing | `src/useSystemState.ts` | `setTimeout(r, 800 + Math.random() * 700)` in `destroyAll()` |

---

## 14. TypeScript Types Reference

Defined in **`src/types.ts`**. These are the contracts everything is built around.

### `ServiceStatus`
```ts
type ServiceStatus = 'offline' | 'pending' | 'online' | 'error' | 'stopping';
```
The five states a service can be in. The UI renders differently for each.

### `PhaseId`
```ts
type PhaseId = 'frontend' | 'api-gateway' | 'dynamodb' | 'oidc' | 'terraform' | 'teardown' | 'integration';
```
The canonical ID for each phase. Must be extended here when adding a new phase.

### `Service`
```ts
interface Service {
  id: PhaseId;
  name: string;
  shortName: string;
  description: string;
  phase: number;
  status: ServiceStatus;
  uptime?: string;
  latency?: number;
  dependencies: PhaseId[];
  metrics?: Record<string, string | number>;
}
```
The full shape of a service. `latency` and `uptime` are set when the service comes online. `metrics` shows key-value pairs in the card and metrics panel.

### `LogEntry`
```ts
interface LogEntry {
  id: string;
  timestamp: string;
  level: 'info' | 'warn' | 'error' | 'success' | 'system' | 'cmd';
  message: string;
  service?: PhaseId;
}
```
One line in the terminal. `level` controls color. `service` is used to filter with `logs <service>`.

### `SystemState['deploymentState']`
```ts
'idle' | 'deploying' | 'running' | 'tearing-down' | 'error'
```
The top-level state machine. Controls button disabled states, progress bar visibility, header label, quick-command suggestions, and status bar color.
