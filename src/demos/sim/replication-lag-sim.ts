export type Write = { value: string; at: number };

/** The value a follower shows at `now`: the newest write that arrived `lag` seconds after it happened. */
export function followerValue(writes: Write[], lag: number, now: number, initial: string): string {
  const arrived = writes.filter((w) => w.at + lag <= now);
  return arrived.length ? arrived[arrived.length - 1].value : initial;
}

export function leaderValue(writes: Write[], initial: string): string {
  return writes.length ? writes[writes.length - 1].value : initial;
}

export type ReadPolicy = 'any-follower' | 'leader-after-write';

/**
 * Where a read goes. With "leader-after-write", the user's reads go to the leader
 * for `lag` seconds after their last write, so they always see their own change.
 */
export function readSource(
  policy: ReadPolicy,
  lastWriteAt: number | null,
  lag: number,
  now: number,
) {
  if (policy === 'leader-after-write' && lastWriteAt !== null && now - lastWriteAt < lag)
    return 'leader';
  return 'follower';
}

export function readValue(
  policy: ReadPolicy,
  writes: Write[],
  lag: number,
  now: number,
  initial: string,
): { source: 'leader' | 'follower'; value: string; stale: boolean } {
  const lastWriteAt = writes.length ? writes[writes.length - 1].at : null;
  const source = readSource(policy, lastWriteAt, lag, now);
  const value =
    source === 'leader' ? leaderValue(writes, initial) : followerValue(writes, lag, now, initial);
  return { source, value, stale: value !== leaderValue(writes, initial) };
}
