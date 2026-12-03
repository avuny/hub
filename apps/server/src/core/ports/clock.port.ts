/** Clock port: services never call Date.now directly, so tests control time. */
export interface Clock {
  now(): Date
  nowMs(): number
}

export function createSystemClock(): Clock {
  return { now: () => new Date(), nowMs: () => Date.now() }
}
