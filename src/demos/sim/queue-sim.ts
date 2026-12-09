export type QueueConfig = {
  /** Messages produced per tick. */
  producerRate: number;
  consumers: number;
  /** Messages one consumer finishes per tick. */
  consumerSpeed: number;
  /** Maximum queue depth, or null for an unbounded queue. */
  capacity: number | null;
};

export type QueueState = { depth: number; processed: number; rejected: number; history: number[] };

export const HISTORY_LENGTH = 40;

export const emptyQueue = (): QueueState => ({ depth: 0, processed: 0, rejected: 0, history: [] });

/** One tick: producers add work, a bounded queue rejects what does not fit, consumers drain. */
export function step(state: QueueState, config: QueueConfig): QueueState {
  const room = config.capacity === null ? Infinity : config.capacity - state.depth;
  const accepted = Math.min(config.producerRate, Math.max(0, room));
  const rejected = config.producerRate - accepted;
  const afterProduce = state.depth + accepted;
  const done = Math.min(afterProduce, config.consumers * config.consumerSpeed);
  const depth = afterProduce - done;
  return {
    depth,
    processed: state.processed + done,
    rejected: state.rejected + rejected,
    history: [...state.history, depth].slice(-HISTORY_LENGTH),
  };
}
