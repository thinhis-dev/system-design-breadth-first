import { useState } from 'react';
import { DemoFrame, demoButton } from './demo-frame.tsx';
import {
  createLb,
  healthCheck,
  sendRequest,
  setUp,
  tick,
  type Algorithm,
  type LbState,
} from './sim/load-balancer-sim.ts';

const ALGORITHMS: { id: Algorithm; label: string }[] = [
  { id: 'round-robin', label: 'Round robin' },
  { id: 'least-connections', label: 'Least connections' },
  { id: 'ip-hash', label: 'IP hash' },
];
// Server 3 is slow on purpose: it finishes one request per tick, the others three.
const SPEEDS = [3, 3, 1];
const CLIENTS = ['10.0.0.1', '10.0.0.2', '10.0.0.3', '10.0.0.4', '10.0.0.5', '10.0.0.6'];

export default function LoadBalancerDemo() {
  const [algorithm, setAlgorithm] = useState<Algorithm>('round-robin');
  const [state, setState] = useState<LbState>(() => createLb(SPEEDS));

  const sendBurst = () =>
    setState((s) => tick(CLIENTS.reduce((acc, client) => sendRequest(acc, algorithm, client), s)));

  return (
    <DemoFrame
      title="Load balancer: algorithms and health checks"
      notice="Under round robin, the slow server 3 builds a queue because it gets the same share as the fast ones. Least connections sends it less. Take a server down: requests to it fail until the next health check removes it."
      controls={
        <>
          {ALGORITHMS.map((a) => (
            <button
              key={a.id}
              type="button"
              className={demoButton}
              aria-pressed={algorithm === a.id}
              onClick={() => setAlgorithm(a.id)}
            >
              {a.label}
            </button>
          ))}
          <button type="button" className={demoButton} onClick={sendBurst}>
            Send 6 requests
          </button>
          <button type="button" className={demoButton} onClick={() => setState(healthCheck)}>
            Run health check
          </button>
          <button type="button" className={demoButton} onClick={() => setState(createLb(SPEEDS))}>
            Reset
          </button>
        </>
      }
    >
      <svg
        viewBox="0 0 420 200"
        className="h-auto w-full max-w-xl"
        role="img"
        aria-label="Clients, a load balancer and three servers with their queues"
      >
        <rect
          x="10"
          y="80"
          width="70"
          height="40"
          rx="6"
          className="fill-slate-100 stroke-slate-400"
        />
        <text x="45" y="104" textAnchor="middle" className="fill-slate-800 text-[12px]">
          Clients
        </text>
        <rect
          x="120"
          y="80"
          width="80"
          height="40"
          rx="6"
          className="fill-indigo-100 stroke-indigo-500"
        />
        <text x="160" y="104" textAnchor="middle" className="fill-indigo-900 text-[12px]">
          LB
        </text>
        <line x1="80" y1="100" x2="120" y2="100" className="stroke-slate-500" />
        {state.servers.map((server, i) => {
          const y = 20 + i * 62;
          const fill = !server.up
            ? 'fill-rose-100 stroke-rose-500'
            : 'fill-emerald-50 stroke-emerald-600';
          return (
            <g key={server.id}>
              <line
                x1="200"
                y1="100"
                x2="250"
                y2={y + 20}
                className={server.healthy ? 'stroke-slate-500' : 'stroke-slate-300'}
                strokeDasharray={server.healthy ? undefined : '4 3'}
              />
              <rect x="250" y={y} width="90" height="40" rx="6" className={fill} />
              <text x="295" y={y + 17} textAnchor="middle" className="fill-slate-900 text-[11px]">
                Server {server.id + 1}
                {server.speed === 1 ? ' (slow)' : ''}
              </text>
              <text x="295" y={y + 32} textAnchor="middle" className="fill-slate-600 text-[10px]">
                {server.up ? `done ${server.served}` : 'down'}
                {!server.healthy ? ', removed' : ''}
              </text>
              {Array.from({ length: Math.min(server.active, 8) }, (_, k) => (
                <rect
                  key={k}
                  x={346 + k * 8}
                  y={y + 14}
                  width="6"
                  height="12"
                  className="fill-amber-500"
                />
              ))}
              {server.active > 8 && (
                <text x="412" y={y + 25} className="fill-amber-700 text-[10px]">
                  +
                </text>
              )}
            </g>
          );
        })}
      </svg>
      <div className="mt-2 flex flex-wrap gap-3 text-sm">
        {state.servers.map((server) => (
          <label key={server.id} className="flex items-center gap-1">
            <input
              type="checkbox"
              checked={server.up}
              onChange={(e) => setState((s) => setUp(s, server.id, e.target.checked))}
            />
            Server {server.id + 1} up
          </label>
        ))}
        <span className="text-slate-700">
          Queued: {state.servers.map((s) => s.active).join(' / ')}
        </span>
        <span className="text-rose-700">Failed requests: {state.failed}</span>
      </div>
    </DemoFrame>
  );
}
