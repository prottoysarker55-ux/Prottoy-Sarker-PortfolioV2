import { useMemo, useState } from 'react';
import {
  RotateCcw,
  Check,
  Lock,
  Plus,
  Minus,
  Trash2,
  ArrowRight,
  Users,
  Ticket,
} from 'lucide-react';
import type { ProjectItem } from '../data/portfolio';
import { ResilientImage } from './ResilientImage';

/* 1. MOVIE TICKET SYSTEM */
function MovieTicketDemo() {
  const rows = ['A', 'B', 'C', 'D'];
  const cols = [1, 2, 3, 4, 5, 6];
  const initialBooked = ['A2', 'A3', 'B5', 'C1', 'C2', 'D4'];
  const [booked, setBooked] = useState<string[]>(initialBooked);
  const [selected, setSelected] = useState<string[]>([]);
  const [confirmed, setConfirmed] = useState<string | null>(null);
  const price = 350;

  const toggleSeat = (seat: string) => {
    if (booked.includes(seat)) return;
    setConfirmed(null);
    setSelected((prev) =>
      prev.includes(seat) ? prev.filter((s) => s !== seat) : [...prev, seat]
    );
  };

  const confirmBooking = () => {
    if (selected.length === 0) return;
    setBooked((prev) => [...prev, ...selected]);
    setConfirmed(`Reserved ${selected.sort().join(', ')} · Total ৳${(selected.length * price).toLocaleString()}`);
    setSelected([]);
  };

  return (
    <div className="space-y-4">
      <div className="rounded-md bg-[var(--t-elevated)] py-1.5 text-center font-mono text-xs tracking-widest text-[var(--t-ink-soft)] uppercase">
        Screen Front
      </div>
      <div className="grid gap-2">
        {rows.map((r) => (
          <div key={r} className="flex items-center justify-center gap-2">
            <span className="w-5 font-mono text-xs text-[var(--t-ink-muted)]">{r}</span>
            <div className="grid grid-cols-6 gap-2">
              {cols.map((c) => {
                const seat = `${r}${c}`;
                const isBooked = booked.includes(seat);
                const isSel = selected.includes(seat);
                return (
                  <button
                    key={seat}
                    type="button"
                    disabled={isBooked}
                    onClick={() => toggleSeat(seat)}
                    className={`h-9 w-10 rounded-md font-mono text-xs tabular-nums transition-colors cursor-pointer disabled:cursor-not-allowed ${
                      isBooked
                        ? 'bg-[var(--t-elevated)] text-[var(--t-ink-muted)]/60 border border-[var(--t-line)] line-through'
                        : isSel
                        ? 'bg-[var(--t-accent)] text-[#f7f4ee] dark:text-[#0a0908] font-semibold border border-[var(--t-accent)]'
                        : 'bg-[var(--t-surface)] text-[var(--t-ink)] border border-[var(--t-line)] hover:border-[var(--t-accent)]'
                    }`}
                  >
                    {seat}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--t-line-soft)] pt-4 text-xs">
        <div className="flex items-center gap-4 text-[var(--t-ink-soft)]">
          <span>Available ({24 - booked.length})</span>
          <span aria-hidden="true">·</span>
          <span>Selected ({selected.length})</span>
          <span aria-hidden="true">·</span>
          <span className="tabular-nums text-[var(--t-ink-strong)] font-medium">
            Total: ৳{(selected.length * price).toLocaleString()}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setBooked(initialBooked);
              setSelected([]);
              setConfirmed(null);
            }}
            className="inline-flex items-center gap-1.5 rounded-md border border-[var(--t-line)] px-3 py-1.5 text-xs text-[var(--t-ink-soft)] hover:text-[var(--t-ink-strong)] cursor-pointer"
          >
            <RotateCcw className="h-3 w-3" /> Reset
          </button>
          <button
            type="button"
            disabled={selected.length === 0}
            onClick={confirmBooking}
            className="rounded-md bg-[var(--t-accent)] px-3.5 py-1.5 text-xs font-semibold text-[#f7f4ee] dark:text-[#0a0908] hover:opacity-90 disabled:opacity-40 cursor-pointer"
          >
            Confirm Seats
          </button>
        </div>
      </div>
      {confirmed && (
        <p className="text-xs text-[var(--t-accent-soft)] border border-[var(--t-accent)]/35 bg-[var(--t-accent-tint)] rounded-md px-3 py-2">
          {confirmed}
        </p>
      )}
    </div>
  );
}

/* 2. AI RICE CLASSIFICATION (Illustrative Preview) */
function RiceMlDemo({ image }: { image?: string }) {
  const varieties = [
    {
      name: 'Basmati Long Grain',
      ratio: '3.6 : 1',
      length: '7.2 mm',
      tone: 'Ivory White',
      texture: 'Smooth, slender tapered ends',
      note: 'High length-to-width aspect ratio differentiates this class cleanly.',
    },
    {
      name: 'Jasmine Aromatic',
      ratio: '2.9 : 1',
      length: '6.3 mm',
      tone: 'Translucent Pearl',
      texture: 'Slightly broader mid-grain contour',
      note: 'Mid-slender shape with soft translucent edges.',
    },
    {
      name: 'Short Grain Arborio',
      ratio: '1.7 : 1',
      length: '5.1 mm',
      tone: 'Chalky White Core',
      texture: 'Compact, rounded oval silhouette',
      note: 'Low aspect ratio and prominent opaque starch center.',
    },
    {
      name: 'Red Cargo Rice',
      ratio: '2.6 : 1',
      length: '6.1 mm',
      tone: 'Russet Brown-Red',
      texture: 'Unpolished fibrous bran layer',
      note: 'Color histogram separates unmilled bran variants easily.',
    },
  ];
  const [idx, setIdx] = useState(0);
  const current = varieties[idx];

  return (
    <div className="space-y-4">
      {image && (
        <div className="overflow-hidden rounded-lg border border-[var(--t-line)] aspect-[16/9]">
          <ResilientImage
            src={image}
            alt="Rice grain varieties arranged on dark slate for computer vision study"
            className="h-full w-full object-cover"
          />
        </div>
      )}
      <div className="flex flex-wrap gap-1.5">
        {varieties.map((v, i) => (
          <button
            key={v.name}
            type="button"
            onClick={() => setIdx(i)}
            className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
              idx === i
                ? 'bg-[var(--t-accent)] text-[#f7f4ee] dark:text-[#0a0908]'
                : 'bg-[var(--t-elevated)] text-[var(--t-ink-soft)] hover:text-[var(--t-ink-strong)] border border-[var(--t-line)]'
            }`}
          >
            {v.name}
          </button>
        ))}
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 border-t border-[var(--t-line-soft)] pt-4">
        <div>
          <p className="text-xs text-[var(--t-ink-muted)]">Aspect Ratio</p>
          <p className="mt-0.5 font-mono text-sm tabular-nums text-[var(--t-ink-strong)]">{current.ratio}</p>
        </div>
        <div>
          <p className="text-xs text-[var(--t-ink-muted)]">Avg. Length</p>
          <p className="mt-0.5 font-mono text-sm tabular-nums text-[var(--t-ink-strong)]">{current.length}</p>
        </div>
        <div>
          <p className="text-xs text-[var(--t-ink-muted)]">Color Profile</p>
          <p className="mt-0.5 text-sm text-[var(--t-ink-strong)]">{current.tone}</p>
        </div>
        <div>
          <p className="text-xs text-[var(--t-ink-muted)]">Surface</p>
          <p className="mt-0.5 text-sm text-[var(--t-ink-strong)]">{current.texture}</p>
        </div>
      </div>
      <p className="text-xs text-[var(--t-ink-soft)]">
        {current.note} <span className="text-[var(--t-ink-muted)]">(Illustrative UI concept preview — no connected backend ML model.)</span>
      </p>
    </div>
  );
}

/* 3. CAMPUS NAVIGATION (Real BFS, DFS, Dijkstra) */
const CAMPUS_NODES: Record<string, { label: string; x: number; y: number }> = {
  Gate: { label: 'Main Gate', x: 55, y: 120 },
  Admin: { label: 'Admin', x: 165, y: 50 },
  Library: { label: 'Library', x: 175, y: 185 },
  Lab: { label: 'Lab Wing', x: 300, y: 60 },
  Cafe: { label: 'Cafeteria', x: 300, y: 190 },
  Aud: { label: 'Auditorium', x: 425, y: 120 },
};

const CAMPUS_EDGES: Array<[string, string, number]> = [
  ['Gate', 'Admin', 120],
  ['Gate', 'Library', 180],
  ['Admin', 'Lab', 140],
  ['Admin', 'Library', 160],
  ['Library', 'Cafe', 130],
  ['Lab', 'Cafe', 110],
  ['Lab', 'Aud', 190],
  ['Cafe', 'Aud', 150],
];

function buildAdj() {
  const adj: Record<string, Array<{ to: string; w: number }>> = {};
  Object.keys(CAMPUS_NODES).forEach((k) => {
    adj[k] = [];
  });
  CAMPUS_EDGES.forEach(([u, v, w]) => {
    adj[u].push({ to: v, w });
    adj[v].push({ to: u, w });
  });
  return adj;
}

function runRoute(start: string, end: string, algo: 'dijkstra' | 'bfs' | 'dfs') {
  const adj = buildAdj();
  if (algo === 'bfs') {
    const queue: string[][] = [[start]];
    const seen = new Set([start]);
    while (queue.length) {
      const path = queue.shift()!;
      const last = path[path.length - 1];
      if (last === end) return { path, cost: calcCost(path, adj) };
      for (const n of adj[last]) {
        if (!seen.has(n.to)) {
          seen.add(n.to);
          queue.push([...path, n.to]);
        }
      }
    }
  } else if (algo === 'dfs') {
    const stack: string[][] = [[start]];
    const seen = new Set<string>();
    while (stack.length) {
      const path = stack.pop()!;
      const last = path[path.length - 1];
      if (last === end) return { path, cost: calcCost(path, adj) };
      if (seen.has(last)) continue;
      seen.add(last);
      for (const n of [...adj[last]].reverse()) {
        if (!seen.has(n.to)) stack.push([...path, n.to]);
      }
    }
  } else {
    const dist: Record<string, number> = {};
    const prev: Record<string, string | null> = {};
    const unvisited = new Set(Object.keys(CAMPUS_NODES));
    Object.keys(CAMPUS_NODES).forEach((k) => {
      dist[k] = Infinity;
      prev[k] = null;
    });
    dist[start] = 0;
    while (unvisited.size) {
      let u: string | null = null;
      unvisited.forEach((node) => {
        if (u === null || dist[node] < dist[u]) u = node;
      });
      if (!u || dist[u] === Infinity) break;
      unvisited.delete(u);
      if (u === end) break;
      for (const e of adj[u]) {
        const alt = dist[u] + e.w;
        if (alt < dist[e.to]) {
          dist[e.to] = alt;
          prev[e.to] = u;
        }
      }
    }
    const path: string[] = [];
    let curr: string | null = end;
    while (curr) {
      path.unshift(curr);
      curr = prev[curr];
    }
    return { path, cost: dist[end] };
  }
  return { path: [start], cost: 0 };
}

function calcCost(path: string[], adj: Record<string, Array<{ to: string; w: number }>>) {
  let sum = 0;
  for (let i = 0; i < path.length - 1; i++) {
    const edge = adj[path[i]].find((e) => e.to === path[i + 1]);
    if (edge) sum += edge.w;
  }
  return sum;
}

function CampusNavDemo() {
  const [start, setStart] = useState('Gate');
  const [end, setEnd] = useState('Aud');
  const [algo, setAlgo] = useState<'dijkstra' | 'bfs' | 'dfs'>('dijkstra');

  const result = useMemo(() => runRoute(start, end, algo), [start, end, algo]);
  const inEdge = (u: string, v: string) => {
    for (let i = 0; i < result.path.length - 1; i++) {
      const a = result.path[i];
      const b = result.path[i + 1];
      if ((a === u && b === v) || (a === v && b === u)) return true;
    }
    return false;
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3 text-xs">
        <label className="flex items-center gap-2 text-[var(--t-ink-soft)]">
          From
          <select
            value={start}
            onChange={(e) => setStart(e.target.value)}
            className="rounded-md border border-[var(--t-line)] bg-[var(--t-elevated)] px-2.5 py-1.5 text-[var(--t-ink-strong)]"
          >
            {Object.entries(CAMPUS_NODES).map(([k, v]) => (
              <option key={k} value={k}>
                {v.label}
              </option>
            ))}
          </select>
        </label>
        <label className="flex items-center gap-2 text-[var(--t-ink-soft)]">
          To
          <select
            value={end}
            onChange={(e) => setEnd(e.target.value)}
            className="rounded-md border border-[var(--t-line)] bg-[var(--t-elevated)] px-2.5 py-1.5 text-[var(--t-ink-strong)]"
          >
            {Object.entries(CAMPUS_NODES).map(([k, v]) => (
              <option key={k} value={k}>
                {v.label}
              </option>
            ))}
          </select>
        </label>
        <div className="flex items-center gap-1 rounded-md bg-[var(--t-elevated)] p-0.5 border border-[var(--t-line)]">
          {(['dijkstra', 'bfs', 'dfs'] as const).map((a) => (
            <button
              key={a}
              type="button"
              onClick={() => setAlgo(a)}
              className={`rounded px-2.5 py-1 text-xs uppercase font-mono cursor-pointer transition-colors ${
                algo === a
                  ? 'bg-[var(--t-accent)] text-[#f7f4ee] dark:text-[#0a0908] font-semibold'
                  : 'text-[var(--t-ink-soft)] hover:text-[var(--t-ink-strong)]'
              }`}
            >
              {a}
            </button>
          ))}
        </div>
      </div>

      <div className="overflow-x-auto rounded-lg border border-[var(--t-line)] bg-[var(--t-canvas-alt)] p-2">
        <svg viewBox="0 0 480 240" className="w-full min-w-[360px] h-auto" role="img" aria-label="Campus route graph">
          {CAMPUS_EDGES.map(([u, v, w]) => {
            const p1 = CAMPUS_NODES[u];
            const p2 = CAMPUS_NODES[v];
            const active = inEdge(u, v);
            const mx = (p1.x + p2.x) / 2;
            const my = (p1.y + p2.y) / 2;
            return (
              <g key={`${u}-${v}`}>
                <line
                  x1={p1.x}
                  y1={p1.y}
                  x2={p2.x}
                  y2={p2.y}
                  style={{ stroke: active ? 'var(--t-accent)' : 'var(--t-line)' }}
                  strokeWidth={active ? 3 : 1.5}
                />
                <text
                  x={mx}
                  y={my - 5}
                  textAnchor="middle"
                  style={{ fill: 'var(--t-ink-muted)' }}
                  className="font-mono text-[10px]"
                >
                  {w}m
                </text>
              </g>
            );
          })}
          {Object.entries(CAMPUS_NODES).map(([id, node]) => {
            const active = result.path.includes(id);
            const isEnd = id === start || id === end;
            return (
              <g key={id}>
                <circle
                  cx={node.x}
                  cy={node.y}
                  r={isEnd ? 16 : 13}
                  style={{
                    fill: active ? 'var(--t-accent)' : 'var(--t-surface)',
                    stroke: active ? 'var(--t-ink-strong)' : 'var(--t-line)',
                  }}
                  strokeWidth={1.5}
                />
                <text
                  x={node.x}
                  y={node.y + 30}
                  textAnchor="middle"
                  style={{ fill: 'var(--t-ink)' }}
                  className="text-[11px] font-medium"
                >
                  {node.label}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <p className="text-[var(--t-ink-soft)]">
          Path:{' '}
          <span className="font-mono text-[var(--t-accent-soft)]">
            {result.path.map((k) => CAMPUS_NODES[k].label).join(' → ')}
          </span>
        </p>
        <p className="font-mono tabular-nums text-[var(--t-ink-strong)]">Distance: {result.cost} m</p>
      </div>
    </div>
  );
}

/* 4. COURSE PREREQUISITE CHECKER */
const COURSES = [
  { code: 'CSE101', title: 'Structured Programming', reqs: [] },
  { code: 'CSE102', title: 'Discrete Mathematics', reqs: [] },
  { code: 'CSE201', title: 'Data Structures', reqs: ['CSE101', 'CSE102'] },
  { code: 'CSE202', title: 'Object-Oriented Programming', reqs: ['CSE101'] },
  { code: 'CSE301', title: 'Algorithms', reqs: ['CSE201'] },
  { code: 'CSE305', title: 'Computer Networks', reqs: ['CSE201', 'CSE202'] },
];

function CoursePrereqDemo() {
  const [done, setDone] = useState<string[]>(['CSE101', 'CSE102']);
  const toggle = (code: string) =>
    setDone((prev) => (prev.includes(code) ? prev.filter((c) => c !== code) : [...prev, code]));

  return (
    <div className="space-y-3">
      <p className="text-xs text-[var(--t-ink-soft)]">
        Click any course to mark it completed and watch downstream courses unlock automatically.
      </p>
      <div className="grid gap-2.5 sm:grid-cols-2">
        {COURSES.map((c) => {
          const isDone = done.includes(c.code);
          const missing = c.reqs.filter((r) => !done.includes(r));
          const unlocked = missing.length === 0;
          return (
            <button
              key={c.code}
              type="button"
              onClick={() => toggle(c.code)}
              className={`flex items-start justify-between gap-3 rounded-lg border p-3.5 text-left transition-colors cursor-pointer ${
                isDone
                  ? 'border-[var(--t-accent)]/60 bg-[var(--t-accent-tint)]'
                  : unlocked
                  ? 'border-[var(--t-line)] bg-[var(--t-elevated)] hover:border-[var(--t-accent)]/50'
                  : 'border-[var(--t-line-soft)] bg-[var(--t-canvas-alt)] opacity-75'
              }`}
            >
              <div>
                <p className="font-mono text-xs text-[var(--t-accent)]">{c.code}</p>
                <p className="text-sm font-medium text-[var(--t-ink-strong)]">{c.title}</p>
                <p className="mt-1 text-xs text-[var(--t-ink-muted)]">
                  {isDone
                    ? 'Completed'
                    : unlocked
                    ? 'Eligible to enroll'
                    : `Needs: ${missing.join(', ')}`}
                </p>
              </div>
              {isDone ? (
                <Check className="h-4 w-4 text-[var(--t-accent)] shrink-0 mt-0.5" />
              ) : !unlocked ? (
                <Lock className="h-4 w-4 text-[var(--t-ink-muted)] shrink-0 mt-0.5" />
              ) : null}
            </button>
          );
        })}
      </div>
    </div>
  );
}

/* 5. EVENT SEATING ALLOCATOR */
function EventSeatingDemo() {
  const total = 16;
  const [occupied, setOccupied] = useState<string[]>(['S2', 'S3', 'S9']);
  const [groupSize, setGroupSize] = useState(3);
  const [message, setMessage] = useState('Choose a group size to find contiguous conflict-free seats.');

  const allocate = () => {
    for (let i = 1; i <= total - groupSize + 1; i++) {
      const candidate = Array.from({ length: groupSize }, (_, k) => `S${i + k}`);
      if (candidate.every((s) => !occupied.includes(s))) {
        setOccupied((prev) => [...prev, ...candidate]);
        setMessage(`Allocated ${candidate.join(', ')} without conflicts.`);
        return;
      }
    }
    setMessage(`No contiguous block of ${groupSize} seats available.`);
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-4 sm:grid-cols-8 gap-2">
        {Array.from({ length: total }, (_, i) => {
          const seat = `S${i + 1}`;
          const taken = occupied.includes(seat);
          return (
            <div
              key={seat}
              className={`rounded-md border py-2 text-center font-mono text-xs tabular-nums ${
                taken
                  ? 'border-[var(--t-accent)]/55 bg-[var(--t-accent-tint)] text-[var(--t-ink-strong)]'
                  : 'border-[var(--t-line)] bg-[var(--t-elevated)] text-[var(--t-ink-muted)]'
              }`}
            >
              {seat}
            </div>
          );
        })}
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--t-line-soft)] pt-4 text-xs">
        <label className="flex items-center gap-2 text-[var(--t-ink-soft)]">
          Group size
          <input
            type="number"
            min={1}
            max={6}
            value={groupSize}
            onChange={(e) => setGroupSize(Math.max(1, Math.min(6, Number(e.target.value) || 1)))}
            className="w-16 rounded-md border border-[var(--t-line)] bg-[var(--t-elevated)] px-2 py-1 text-center font-mono text-[var(--t-ink-strong)]"
          />
        </label>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setOccupied(['S2', 'S3', 'S9']);
              setMessage('Seats reset to initial hall layout.');
            }}
            className="rounded-md border border-[var(--t-line)] px-3 py-1.5 text-xs text-[var(--t-ink-soft)] hover:text-[var(--t-ink-strong)] cursor-pointer"
          >
            Reset
          </button>
          <button
            type="button"
            onClick={allocate}
            className="rounded-md bg-[var(--t-accent)] px-3.5 py-1.5 text-xs font-semibold text-[#f7f4ee] dark:text-[#0a0908] hover:opacity-90 cursor-pointer"
          >
            Allocate Block
          </button>
        </div>
      </div>
      <p className="text-xs text-[var(--t-ink-soft)]">{message}</p>
    </div>
  );
}

/* 6. COIN CHANGE WAYS COUNTER (Real DP) */
function CoinChangeDemo() {
  const [target, setTarget] = useState(10);
  const [coinsInput, setCoinsInput] = useState('1, 2, 5');

  const dpResult = useMemo(() => {
    const safeTarget = Math.max(0, Math.min(40, target));
    const coins = coinsInput
      .split(',')
      .map((s) => parseInt(s.trim(), 10))
      .filter((n) => !Number.isNaN(n) && n > 0 && n <= 40);
    const uniqueCoins = Array.from(new Set(coins)).sort((a, b) => a - b);
    const dp = new Array(safeTarget + 1).fill(0);
    dp[0] = 1;
    for (const coin of uniqueCoins) {
      for (let amt = coin; amt <= safeTarget; amt++) {
        dp[amt] += dp[amt - coin];
      }
    }
    return { dp, uniqueCoins, safeTarget };
  }, [target, coinsInput]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-4 text-xs">
        <label className="flex flex-col gap-1 text-[var(--t-ink-soft)]">
          Target Amount (0–40)
          <input
            type="number"
            min={0}
            max={40}
            value={target}
            onChange={(e) => setTarget(Number(e.target.value) || 0)}
            className="w-28 rounded-md border border-[var(--t-line)] bg-[var(--t-elevated)] px-2.5 py-1.5 font-mono tabular-nums text-[var(--t-ink-strong)]"
          />
        </label>
        <label className="flex flex-col gap-1 text-[var(--t-ink-soft)]">
          Coin Denominations
          <input
            type="text"
            value={coinsInput}
            onChange={(e) => setCoinsInput(e.target.value)}
            placeholder="1, 2, 5"
            className="w-44 rounded-md border border-[var(--t-line)] bg-[var(--t-elevated)] px-2.5 py-1.5 font-mono text-[var(--t-ink-strong)]"
          />
        </label>
      </div>
      <div className="rounded-lg border border-[var(--t-line)] bg-[var(--t-canvas-alt)] p-4">
        <p className="text-xs text-[var(--t-ink-soft)]">Total combinations for amount {dpResult.safeTarget}</p>
        <p className="mt-1 font-display text-3xl font-bold tabular-nums text-[var(--t-accent)]">
          {dpResult.dp[dpResult.safeTarget].toLocaleString()} ways
        </p>
        <div className="mt-4 flex flex-wrap gap-1.5">
          {dpResult.dp.map((val, idx) => (
            <div
              key={idx}
              className={`min-w-[44px] rounded border px-2 py-1 text-center font-mono text-[11px] tabular-nums ${
                idx === dpResult.safeTarget
                  ? 'border-[var(--t-accent)]/70 bg-[var(--t-accent-tint)] text-[var(--t-ink-strong)]'
                  : 'border-[var(--t-line)] bg-[var(--t-surface)] text-[var(--t-ink-soft)]'
              }`}
            >
              <span className="block text-[9px] text-[var(--t-ink-muted)]">{idx}</span>
              <span>{val}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* 7. BUDGET SPLITTER */
function BudgetSplitterDemo() {
  const [total, setTotal] = useState(12000);
  const [cats, setCats] = useState([
    { name: 'Academics & Books', weight: 5 },
    { name: 'Food & Essentials', weight: 4 },
    { name: 'Transport', weight: 2 },
    { name: 'Savings & Gear', weight: 3 },
  ]);

  const totalWeight = cats.reduce((sum, c) => sum + c.weight, 0) || 1;

  return (
    <div className="space-y-4">
      <label className="flex flex-col gap-1 text-xs text-[var(--t-ink-soft)] max-w-xs">
        Monthly Budget (BDT)
        <input
          type="number"
          min={100}
          step={500}
          value={total}
          onChange={(e) => setTotal(Math.max(0, Number(e.target.value) || 0))}
          className="rounded-md border border-[var(--t-line)] bg-[var(--t-elevated)] px-3 py-1.5 font-mono tabular-nums text-[var(--t-ink-strong)]"
        />
      </label>
      <div className="divide-y divide-[var(--t-line-soft)] border-y border-[var(--t-line-soft)]">
        {cats.map((c, idx) => {
          const share = Math.round((c.weight / totalWeight) * total);
          const pct = Math.round((c.weight / totalWeight) * 100);
          return (
            <div key={c.name} className="flex flex-wrap items-center justify-between gap-3 py-3 text-xs">
              <span className="font-medium text-[var(--t-ink-strong)] min-w-[140px]">{c.name}</span>
              <div className="flex items-center gap-2">
                <span className="text-[var(--t-ink-muted)]">Priority</span>
                <input
                  type="range"
                  min={1}
                  max={10}
                  value={c.weight}
                  onChange={(e) => {
                    const next = [...cats];
                    next[idx] = { ...c, weight: Number(e.target.value) };
                    setCats(next);
                  }}
                  className="w-24 accent-[var(--t-accent)]"
                />
                <span className="w-5 font-mono tabular-nums text-[var(--t-ink-soft)]">{c.weight}</span>
              </div>
              <span className="font-mono tabular-nums text-[var(--t-accent)] min-w-[110px] text-right">
                ৳{share.toLocaleString()} ({pct}%)
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* 8. POTASQUEE DIGITAL QUEUE */
function PotasQueeDemo() {
  const [queue, setQueue] = useState([
    { ticket: 'Q-101', name: 'Nafis' },
    { ticket: 'Q-102', name: 'Farhana' },
    { ticket: 'Q-103', name: 'Rakib' },
  ]);
  const [nextNum, setNextNum] = useState(104);
  const [serving, setServing] = useState('Q-100');
  const [visitor, setVisitor] = useState('');

  const joinQueue = (e: React.FormEvent) => {
    e.preventDefault();
    const label = visitor.trim() || `Guest ${nextNum}`;
    setQueue((prev) => [...prev, { ticket: `Q-${nextNum}`, name: label }]);
    setNextNum((n) => n + 1);
    setVisitor('');
  };

  const callNext = () => {
    if (queue.length === 0) return;
    setServing(queue[0].ticket);
    setQueue((prev) => prev.slice(1));
  };

  return (
    <div className="space-y-4">
      <div className="grid sm:grid-cols-2 gap-3">
        <div className="rounded-lg border border-[var(--t-accent)]/35 bg-[var(--t-accent-tint)] p-4">
          <p className="text-xs text-[var(--t-accent-soft)]">Now Serving</p>
          <p className="mt-1 font-mono text-3xl font-bold tabular-nums text-[var(--t-accent)]">
            {serving}
          </p>
        </div>
        <div className="rounded-lg border border-[var(--t-line)] bg-[var(--t-elevated)] p-4 flex items-center justify-between">
          <div>
            <p className="text-xs text-[var(--t-ink-soft)]">Waiting in Line</p>
            <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-[var(--t-ink-strong)]">
              {queue.length}{' '}
              <span className="text-xs font-sans font-normal text-[var(--t-ink-muted)]">
                (~{queue.length * 4} min est.)
              </span>
            </p>
          </div>
          <Users className="h-5 w-5 text-[var(--t-accent)]/70" aria-hidden="true" />
        </div>
      </div>

      <form onSubmit={joinQueue} className="flex flex-wrap gap-2">
        <input
          type="text"
          value={visitor}
          onChange={(e) => setVisitor(e.target.value)}
          placeholder="Enter visitor name"
          className="flex-1 min-w-[160px] rounded-md border border-[var(--t-line)] bg-[var(--t-elevated)] px-3 py-2 text-xs text-[var(--t-ink-strong)] placeholder:text-[var(--t-ink-muted)]"
        />
        <button
          type="submit"
          className="inline-flex items-center gap-1.5 rounded-md bg-[var(--t-accent)] px-3.5 py-2 text-xs font-semibold text-[#f7f4ee] dark:text-[#0a0908] hover:opacity-90 cursor-pointer"
        >
          <Ticket className="h-3.5 w-3.5" /> Issue Token
        </button>
        <button
          type="button"
          onClick={callNext}
          disabled={queue.length === 0}
          className="inline-flex items-center gap-1.5 rounded-md border border-[var(--t-line)] px-3.5 py-2 text-xs text-[var(--t-ink)] hover:border-[var(--t-accent)] disabled:opacity-40 cursor-pointer"
        >
          Call Next <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </form>

      <div className="divide-y divide-[var(--t-line-soft)] border-t border-[var(--t-line-soft)] max-h-40 overflow-y-auto">
        {queue.length === 0 ? (
          <p className="py-3 text-xs text-[var(--t-ink-muted)]">Queue is clear. Issue a token above.</p>
        ) : (
          queue.map((q, i) => (
            <div key={q.ticket} className="flex items-center justify-between py-2 text-xs">
              <span className="font-mono text-[var(--t-accent)] tabular-nums">{q.ticket}</span>
              <span className="text-[var(--t-ink)]">{q.name}</span>
              <span className="text-[var(--t-ink-muted)] tabular-nums">#{i + 1} in line</span>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

/* 9. PORTFOLIO ARCHITECTURE EVOLUTION */
function PortfolioEvolutionDemo() {
  const rows = [
    { area: 'Content Updates', v1: 'Edit 6 separate HTML files manually', v2: 'Edit 1 structured data file (src/data/portfolio.ts)' },
    { area: 'Visual Theme', v1: 'Conflicting red, black, neon & emerald overrides', v2: 'Cohesive dual-theme Light & Dark editorial system' },
    { area: 'Project Discovery', v1: 'Static list without filtering or search', v2: 'Category filter, live search & embedded demos' },
    { area: 'CV & Career Growth', v1: 'Static PDF replacement only', v2: 'Auto-synced printable CV + ready Experience slot' },
  ];

  return (
    <div className="overflow-x-auto rounded-lg border border-[var(--t-line)]">
      <table className="w-full text-left text-xs">
        <thead className="border-b border-[var(--t-line)] bg-[var(--t-elevated)] text-[var(--t-ink-soft)]">
          <tr>
            <th className="px-4 py-2.5 font-medium">Area</th>
            <th className="px-4 py-2.5 font-medium">v1 Static HTML</th>
            <th className="px-4 py-2.5 font-medium text-[var(--t-accent)]">v2 Modular React</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-[var(--t-line-soft)]">
          {rows.map((r) => (
            <tr key={r.area}>
              <td className="px-4 py-3 font-medium text-[var(--t-ink-strong)] whitespace-nowrap">{r.area}</td>
              <td className="px-4 py-3 text-[var(--t-ink-muted)]">{r.v1}</td>
              <td className="px-4 py-3 text-[var(--t-ink)]">{r.v2}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/* 10. SHOP MANAGEMENT POS SYSTEM */
const SHOP_CATALOG = [
  { id: 'item-1', name: 'Mechanical Keyboard', price: 3200 },
  { id: 'item-2', name: 'USB-C Dock Hub', price: 1450 },
  { id: 'item-3', name: 'Wireless Mouse', price: 950 },
  { id: 'item-4', name: 'Laptop Stand', price: 1100 },
];

function ShopPosDemo() {
  const [cart, setCart] = useState<Array<{ id: string; qty: number }>>([
    { id: 'item-1', qty: 1 },
  ]);
  const [checkedOut, setCheckedOut] = useState(false);

  const addItem = (id: string) => {
    setCheckedOut(false);
    setCart((prev) => {
      const existing = prev.find((i) => i.id === id);
      if (existing) return prev.map((i) => (i.id === id ? { ...i, qty: i.qty + 1 } : i));
      return [...prev, { id, qty: 1 }];
    });
  };

  const changeQty = (id: string, delta: number) => {
    setCheckedOut(false);
    setCart((prev) =>
      prev
        .map((i) => (i.id === id ? { ...i, qty: i.qty + delta } : i))
        .filter((i) => i.qty > 0)
    );
  };

  const subtotal = cart.reduce((sum, entry) => {
    const product = SHOP_CATALOG.find((p) => p.id === entry.id);
    return sum + (product ? product.price * entry.qty : 0);
  }, 0);
  const vat = Math.round(subtotal * 0.05);
  const total = subtotal + vat;

  return (
    <div className="grid gap-4 md:grid-cols-2">
      <div className="space-y-2">
        <p className="text-xs font-medium text-[var(--t-ink-soft)]">Storefront Catalog</p>
        {SHOP_CATALOG.map((p) => (
          <div
            key={p.id}
            className="flex items-center justify-between rounded-md border border-[var(--t-line)] bg-[var(--t-elevated)] px-3 py-2 text-xs"
          >
            <div>
              <p className="font-medium text-[var(--t-ink-strong)]">{p.name}</p>
              <p className="font-mono tabular-nums text-[var(--t-ink-muted)]">৳{p.price.toLocaleString()}</p>
            </div>
            <button
              type="button"
              onClick={() => addItem(p.id)}
              className="inline-flex items-center gap-1 rounded bg-[var(--t-accent-tint)] border border-[var(--t-accent)]/35 px-2.5 py-1 text-[var(--t-accent)] hover:bg-[var(--t-accent)] hover:text-[#f7f4ee] dark:hover:text-[#0a0908] transition-colors cursor-pointer"
            >
              <Plus className="h-3 w-3" /> Add
            </button>
          </div>
        ))}
      </div>

      <div className="flex flex-col justify-between rounded-md border border-[var(--t-line)] bg-[var(--t-canvas-alt)] p-4 text-xs">
        <div>
          <p className="font-medium text-[var(--t-ink-strong)] pb-2 border-b border-[var(--t-line)]">Active Cart</p>
          {cart.length === 0 ? (
            <p className="py-4 text-[var(--t-ink-muted)]">Cart is empty.</p>
          ) : (
            <div className="divide-y divide-[var(--t-line-soft)]">
              {cart.map((entry) => {
                const product = SHOP_CATALOG.find((p) => p.id === entry.id)!;
                return (
                  <div key={entry.id} className="flex items-center justify-between py-2 gap-2">
                    <span className="truncate text-[var(--t-ink)]">{product.name}</span>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => changeQty(entry.id, -1)}
                        className="p-1 text-[var(--t-ink-soft)] hover:text-[var(--t-ink-strong)] cursor-pointer"
                        aria-label={`Decrease ${product.name}`}
                      >
                        <Minus className="h-3 w-3" />
                      </button>
                      <span className="w-5 text-center font-mono tabular-nums text-[var(--t-ink-strong)]">
                        {entry.qty}
                      </span>
                      <button
                        type="button"
                        onClick={() => changeQty(entry.id, 1)}
                        className="p-1 text-[var(--t-ink-soft)] hover:text-[var(--t-ink-strong)] cursor-pointer"
                        aria-label={`Increase ${product.name}`}
                      >
                        <Plus className="h-3 w-3" />
                      </button>
                      <button
                        type="button"
                        onClick={() => changeQty(entry.id, -entry.qty)}
                        className="p-1 text-[var(--t-ink-muted)] hover:text-rose-500 cursor-pointer"
                        aria-label={`Remove ${product.name}`}
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="mt-4 border-t border-[var(--t-line)] pt-3 space-y-1.5">
          <div className="flex justify-between text-[var(--t-ink-soft)]">
            <span>Subtotal</span>
            <span className="font-mono tabular-nums">৳{subtotal.toLocaleString()}</span>
          </div>
          <div className="flex justify-between text-[var(--t-ink-soft)]">
            <span>VAT (5%)</span>
            <span className="font-mono tabular-nums">৳{vat.toLocaleString()}</span>
          </div>
          <div className="flex justify-between text-sm font-semibold text-[var(--t-ink-strong)] pt-1">
            <span>Total</span>
            <span className="font-mono tabular-nums text-[var(--t-accent)]">৳{total.toLocaleString()}</span>
          </div>
          <button
            type="button"
            disabled={cart.length === 0}
            onClick={() => setCheckedOut(true)}
            className="mt-3 w-full rounded-md bg-[var(--t-accent)] py-2 text-xs font-semibold text-[#f7f4ee] dark:text-[#0a0908] hover:opacity-90 disabled:opacity-40 cursor-pointer"
          >
            {checkedOut ? 'Receipt Recorded ✓' : 'Complete Sale'}
          </button>
        </div>
      </div>
    </div>
  );
}

export function ProjectInteractiveDemo({ project }: { project: ProjectItem }) {
  switch (project.demoType) {
    case 'movie-ticket':
      return <MovieTicketDemo />;
    case 'rice-ml':
      return <RiceMlDemo image={project.image} />;
    case 'campus-nav':
      return <CampusNavDemo />;
    case 'course-prereq':
      return <CoursePrereqDemo />;
    case 'event-seating':
      return <EventSeatingDemo />;
    case 'coin-change':
      return <CoinChangeDemo />;
    case 'budget-splitter':
      return <BudgetSplitterDemo />;
    case 'potasquee':
      return <PotasQueeDemo />;
    case 'portfolio-evolution':
      return <PortfolioEvolutionDemo />;
    case 'shop-pos':
      return <ShopPosDemo />;
    default:
      return null;
  }
}
