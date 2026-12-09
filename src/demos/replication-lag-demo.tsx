import { useEffect, useState } from 'react';
import { DemoFrame, demoButton } from './demo-frame.tsx';
import {
  followerValue,
  leaderValue,
  readValue,
  type ReadPolicy,
  type Write,
} from './sim/replication-lag-sim.ts';

const INITIAL = 'Hello';
const NAMES = ['Hello', 'Hi there', 'New bio', 'Updated', 'Final bio'];

export default function ReplicationLagDemo() {
  const [lag, setLag] = useState(3);
  const [now, setNow] = useState(0);
  const [writes, setWrites] = useState<Write[]>([]);
  const [policy, setPolicy] = useState<ReadPolicy>('any-follower');
  const [reads, setReads] = useState<string[]>([]);

  useEffect(() => {
    const timer = setInterval(() => setNow((t) => t + 0.5), 500);
    return () => clearInterval(timer);
  }, []);

  const write = () =>
    setWrites((w) => [...w, { value: NAMES[(w.length + 1) % NAMES.length], at: now }]);
  const read = () => {
    const r = readValue(policy, writes, lag, now, INITIAL);
    setReads((list) =>
      [
        `t=${now.toFixed(1)}s from ${r.source}: "${r.value}"${r.stale ? ' (stale!)' : ''}`,
        ...list,
      ].slice(0, 5),
    );
  };

  return (
    <DemoFrame
      title="Leader and follower with replication lag"
      notice="Save a new bio, then read at once. With reads from any follower you see the old bio until the lag passes: your own change seems lost. With 'read from leader after write', your reads go to the leader for a while, so you always see your own write."
      controls={
        <>
          <button type="button" className={demoButton} onClick={write}>
            Save new bio (write to leader)
          </button>
          <button type="button" className={demoButton} onClick={read}>
            Read my profile
          </button>
          <button
            type="button"
            className={demoButton}
            aria-pressed={policy === 'any-follower'}
            onClick={() => setPolicy('any-follower')}
          >
            Read from any follower
          </button>
          <button
            type="button"
            className={demoButton}
            aria-pressed={policy === 'leader-after-write'}
            onClick={() => setPolicy('leader-after-write')}
          >
            Read from leader after write
          </button>
          <label className="flex items-center gap-2">
            Lag: {lag}s
            <input
              type="range"
              min={0}
              max={10}
              value={lag}
              onChange={(e) => setLag(Number(e.target.value))}
            />
          </label>
        </>
      }
    >
      <div className="grid gap-3 p-2 text-sm sm:grid-cols-2">
        <div className="rounded border-2 border-indigo-500 bg-indigo-50 p-3">
          <div className="text-xs text-slate-500">Leader</div>
          <div className="font-semibold">"{leaderValue(writes, INITIAL)}"</div>
        </div>
        <div className="rounded border-2 border-slate-400 bg-slate-50 p-3">
          <div className="text-xs text-slate-500">Follower ({lag}s behind)</div>
          <div className="font-semibold">"{followerValue(writes, lag, now, INITIAL)}"</div>
        </div>
      </div>
      <ul className="p-2 font-mono text-xs" aria-live="polite">
        {reads.map((r, i) => (
          <li key={i} className={r.includes('stale') ? 'text-rose-700' : 'text-emerald-700'}>
            {r}
          </li>
        ))}
      </ul>
    </DemoFrame>
  );
}
