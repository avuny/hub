import { describe, expect, it, vi } from "vitest"
import { createNodeRateLimiter } from "./rate-limiter.js"

describe("node rate limiter", () => {
  it("allows up to the limit inside a window and resets after it", async () => {
    vi.useFakeTimers()
    const limiter = createNodeRateLimiter()
    expect((await limiter.consume("k", 2, 60)).allowed).toBe(true)
    expect((await limiter.consume("k", 2, 60)).allowed).toBe(true)
    const third = await limiter.consume("k", 2, 60)
    expect(third.allowed).toBe(false)
    expect(third.remaining).toBe(0)
    await vi.advanceTimersByTimeAsync(61_000)
    expect((await limiter.consume("k", 2, 60)).allowed).toBe(true)
    vi.useRealTimers()
  })
})
