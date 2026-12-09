import { useEffect, useState } from 'react';
import { DemoFrame, demoButton } from './demo-frame.tsx';
import { HISTORY_LENGTH, emptyQueue, step, type QueueState } from './sim/queue-sim.ts';

const CAPACITY = 30;
const CONSUMER_SPEED = 2;

export default function QueueBackpressureDemo() {
  const [producerRate, setProducerRate] = useState(6);
  const [consumers, setConsumers] = useState(2);
  const [bounded, setBounded] = useState(false);
  const [running, setRunning] = useState(true);
  const [state, setState] = useState<QueueState>(emptyQueue);

  useEffect(() => {
    if (!running) return;
    const config = {
      producerRate,
      consumers,
      consumerSpeed: CONSUMER_SPEED,
      capacity: bounded ? CAPACITY : null,
    };
    const timer = setInterval(() => setState((s) => step(s, config)), 400);
    return () => clearInterval(timer);
  }, [running, producerRate, consumers, bounded]);

  const max = Math.max(CAPACITY, ...state.history, 1);
  const points = state.history
    .map((depth, i) => `${(i / (HISTORY_LENGTH - 1)) * 400},${120 - (depth / max) * 110}`)
    .join(' ');

  return (
    <DemoFrame
      title="Queue depth: producers against consumers"
      notice={`Each consumer handles ${CONSUMER_SPEED} messages per tick. When producers add more than consumers can take, the queue grows without end: latency grows with it. Add consumers and it drains. A bounded queue stops growing and rejects work instead: that rejection is backpressure, a signal to slow down.`}
      controls={
        <>
          <label className="flex items-center gap-2">
            Producer rate: {producerRate}/tick
            <input
              type="range"
              min={0}
              max={12}
              value={producerRate}
              onChange={(e) => setProducerRate(Number(e.target.value))}
            />
          </label>
          <label className="flex items-center gap-2">
            Consumers: {consumers}
            <input
              type="range"
              min={0}
              max={6}
              value={consumers}
              onChange={(e) => setConsumers(Number(e.target.value))}
            />
          </label>
          <button
            type="button"
            className={demoButton}
            aria-pressed={bounded}
            onClick={() => setBounded((b) => !b)}
          >
            Bounded queue ({CAPACITY})
          </button>
          <button type="button" className={demoButton} onClick={() => setRunning((r) => !r)}>
            {running ? 'Pause' : 'Run'}
          </button>
          <button type="button" className={demoButton} onClick={() => setState(emptyQueue())}>
            Reset
          </button>
        </>
      }
    >
      <svg
        viewBox="0 0 400 125"
        className="h-auto w-full max-w-xl"
        role="img"
        aria-label="Queue depth over time"
      >
        {bounded && (
          <line
            x1="0"
            x2="400"
            y1={120 - (CAPACITY / max) * 110}
            y2={120 - (CAPACITY / max) * 110}
            className="stroke-rose-400"
            strokeDasharray="4 3"
          />
        )}
        <polyline points={points} fill="none" className="stroke-indigo-600" strokeWidth="2" />
        <line x1="0" x2="400" y1="120" y2="120" className="stroke-slate-300" />
      </svg>
      <p className="p-2 text-sm" aria-live="off">
        Depth {state.depth}, processed {state.processed}, rejected{' '}
        <span className={state.rejected ? 'text-rose-700' : ''}>{state.rejected}</span>. Capacity
        per tick: {consumers * CONSUMER_SPEED}.
      </p>
    </DemoFrame>
  );
}
