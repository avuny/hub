import { describe, expect, it, vi } from "vitest"
import { createNodeJobs } from "./jobs.js"

describe("node jobs adapter", () => {
  it("runs a registered handler after the delay", async () => {
    vi.useFakeTimers()
    const jobs = createNodeJobs()
    const seen: unknown[] = []
    jobs.register("sweep", async (payload) => {
      seen.push(payload)
    })
    await jobs.enqueue("sweep", { n: 1 }, { delaySeconds: 5 })
    expect(seen).toHaveLength(0)
    await vi.advanceTimersByTimeAsync(5000)
    expect(seen).toEqual([{ n: 1 }])
    jobs.stop()
    vi.useRealTimers()
  })

  it("rejects an unregistered job and a duplicate registration", async () => {
    const jobs = createNodeJobs()
    jobs.register("sweep", async () => {})
    expect(() => jobs.register("sweep", async () => {})).toThrow("twice")
    expect(() => jobs.enqueue("nope", {})).toThrow('No handler registered for job "nope"')
    jobs.stop()
  })
})
