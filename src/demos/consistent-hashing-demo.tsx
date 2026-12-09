import { useMemo, useState } from 'react';
import { DemoFrame, demoButton } from './demo-frame.tsx';
import {
  RING_SIZE,
  assignModulo,
  assignRing,
  buildRing,
  countMoved,
  loadPerNode,
} from './sim/consistent-hashing-sim.ts';
import { hashString } from './sim/load-balancer-sim.ts';

const ALL_NODES = ['A', 'B', 'C', 'D', 'E', 'F'];
const KEYS = Array.from({ length: 1000 }, (_, i) => `user-${i}`);
const COLORS: Record<string, string> = {
  A: '#0284c7',
  B: '#16a34a',
  C: '#d97706',
  D: '#dc2626',
  E: '#7c3aed',
  F: '#db2777',
};

export default function ConsistentHashingDemo() {
  const [count, setCount] = useState(3);
  const [vnodes, setVnodes] = useState(1);
  const [last, setLast] = useState<{ ring: number; mod: number; change: string } | null>(null);
  const nodes = ALL_NODES.slice(0, count);
  const ring = useMemo(() => buildRing(nodes, vnodes), [nodes.join(), vnodes]); // eslint-disable-line react-hooks/exhaustive-deps
  const load = useMemo(() => loadPerNode(assignRing(KEYS, nodes, vnodes), nodes), [ring]); // eslint-disable-line react-hooks/exhaustive-deps

  const change = (next: number) => {
    const before = ALL_NODES.slice(0, count);
    const after = ALL_NODES.slice(0, next);
    setLast({
      ring: countMoved(assignRing(KEYS, before, vnodes), assignRing(KEYS, after, vnodes)),
      mod: countMoved(assignModulo(KEYS, before), assignModulo(KEYS, after)),
      change: next > count ? `added node ${after[next - 1]}` : `removed node ${before[count - 1]}`,
    });
    setCount(next);
  };

  const point = (position: number, radius: number) => {
    const angle = (position / RING_SIZE) * 2 * Math.PI - Math.PI / 2;
    return [120 + radius * Math.cos(angle), 120 + radius * Math.sin(angle)];
  };

  return (
    <DemoFrame
      title="Consistent hashing ring with 1,000 keys"
      notice="Adding or removing a node moves only the keys next to it on the ring, about 1/N of them. With hash mod N, most keys move. With one point per node the spread is uneven; virtual nodes even it out."
      controls={
        <>
          <button
            type="button"
            className={demoButton}
            disabled={count >= ALL_NODES.length}
            onClick={() => change(count + 1)}
          >
            Add node
          </button>
          <button
            type="button"
            className={demoButton}
            disabled={count <= 2}
            onClick={() => change(count - 1)}
          >
            Remove node
          </button>
          <label className="flex items-center gap-2">
            Virtual nodes per node: {vnodes}
            <input
              type="range"
              min={1}
              max={50}
              value={vnodes}
              onChange={(e) => (setVnodes(Number(e.target.value)), setLast(null))}
            />
          </label>
        </>
      }
    >
      <div className="flex flex-wrap items-center gap-4">
        <svg
          viewBox="0 0 240 240"
          className="h-56 w-56"
          role="img"
          aria-label="Hash ring with node positions"
        >
          <circle
            cx="120"
            cy="120"
            r="90"
            fill="none"
            className="stroke-slate-300"
            strokeWidth="2"
          />
          {KEYS.slice(0, 120).map((key) => {
            const [x, y] = point(hashString(key), 78);
            return <circle key={key} cx={x} cy={y} r="1.5" className="fill-slate-400" />;
          })}
          {ring.map((p, i) => {
            const [x, y] = point(p.position, 90);
            return <circle key={i} cx={x} cy={y} r={vnodes > 10 ? 3 : 6} fill={COLORS[p.node]} />;
          })}
        </svg>
        <div className="text-sm">
          <p className="mb-1 font-medium">Keys per node</p>
          <ul>
            {nodes.map((n) => (
              <li key={n} className="flex items-center gap-2">
                <span
                  className="inline-block h-3 w-3 rounded-full"
                  style={{ background: COLORS[n] }}
                />
                {n}: {load[n]}
                <span className="inline-block h-2 bg-slate-300" style={{ width: load[n] / 5 }} />
              </li>
            ))}
          </ul>
          {last && (
            <p className="mt-2" aria-live="polite">
              You {last.change}. Ring: <strong>{last.ring}</strong> keys moved. Hash mod N:{' '}
              <strong>{last.mod}</strong> keys moved.
            </p>
          )}
        </div>
      </div>
    </DemoFrame>
  );
}
