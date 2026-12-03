import { describe, expect, it } from "vitest"
import type { RealtimeEvent, RealtimeHub, RealtimeSocket } from "../realtime-hub.port.js"

/**
 * Shared contract suite for RealtimeHub adapters (PORTS.md rule 4). Every adapter runs this
 * suite in its own test file; a new adapter is done when the suite passes. Covers: join with
 * scopes, publish ordering per room, push to scope, tenant isolation, close on revoke,
 * reconnect with `since`, and state rebuilt after the adapter drops all in-memory state
 * (simulates Durable Object hibernation).
 */
export interface RealtimeHubAdapterHandle {
  hub: RealtimeHub
  /**
   * Test hook: drop every in-memory structure, keeping only what the adapter would serialize
   * per connection (a DO attachment on Workers, the connection object on Node). After this
   * call the hub must still deliver to previously joined connections.
   */
  dropInMemoryState(): Promise<void>
}

export class FakeSocket implements RealtimeSocket {
  sent: string[] = []
  closed: { code?: number; reason?: string } | null = null
  send(data: string): void {
    this.sent.push(data)
  }
  close(code?: number, reason?: string): void {
    this.closed = { code, reason }
  }
  events(): RealtimeEvent[] {
    return this.sent.map((s) => JSON.parse(s) as RealtimeEvent)
  }
}

const principal = (tenantId: string, memberId: string, tokenId?: string) => ({ tenantId, memberId, tokenId })

export function realtimeHubContract(
  adapterName: string,
  makeAdapter: () => Promise<RealtimeHubAdapterHandle> | RealtimeHubAdapterHandle
): void {
  describe(`RealtimeHub contract: ${adapterName}`, () => {
    it("joins with scopes and receives room publishes", async () => {
      const { hub } = await makeAdapter()
      const socket = new FakeSocket()
      const joined = await hub.join({
        socket,
        principal: principal("t1", "m1"),
        scopes: [{ kind: "room", tenantId: "t1", roomId: "r1" }],
      })
      expect(joined.connectionId).toBeTruthy()
      await hub.publish({ tenantId: "t1", type: "message.created", id: "100", roomId: "r1", payload: { text: "hi" } })
      expect(socket.events()).toHaveLength(1)
      expect(socket.events()[0]?.id).toBe("100")
    })

    it("delivers publishes ordered per room by message id", async () => {
      const { hub } = await makeAdapter()
      const socket = new FakeSocket()
      await hub.join({
        socket,
        principal: principal("t1", "m1"),
        scopes: [{ kind: "room", tenantId: "t1", roomId: "r1" }],
      })
      await hub.publish({ tenantId: "t1", type: "message.created", id: "101", roomId: "r1", payload: {} })
      await hub.publish({ tenantId: "t1", type: "message.created", id: "102", roomId: "r1", payload: {} })
      await hub.publish({ tenantId: "t1", type: "message.created", id: "103", roomId: "r1", payload: {} })
      expect(socket.events().map((e) => e.id)).toEqual(["101", "102", "103"])
    })

    it("pushToScope reaches only connections whose scope covers the target", async () => {
      const { hub } = await makeAdapter()
      const allReader = new FakeSocket()
      const mentioned = new FakeSocket()
      await hub.join({
        socket: allReader,
        principal: principal("t1", "m1"),
        scopes: [{ kind: "tenant", tenantId: "t1" }],
      })
      await hub.join({
        socket: mentioned,
        principal: principal("t1", "m2"),
        scopes: [{ kind: "member", tenantId: "t1", memberId: "m2" }],
      })
      const event = { tenantId: "t1", type: "digest.ready", id: "110", payload: {} }
      await hub.pushToScope({ kind: "member", tenantId: "t1", memberId: "m1" }, event)
      expect(allReader.events()).toHaveLength(1)
      expect(mentioned.events()).toHaveLength(0)
    })

    it("read_mentioned connections only get events that mention them", async () => {
      const { hub } = await makeAdapter()
      const socket = new FakeSocket()
      await hub.join({
        socket,
        principal: principal("t1", "m2"),
        scopes: [{ kind: "member", tenantId: "t1", memberId: "m2" }],
      })
      await hub.publish({ tenantId: "t1", type: "message.created", id: "120", roomId: "r1", payload: {}, mentions: ["m9"] })
      await hub.publish({ tenantId: "t1", type: "message.created", id: "121", roomId: "r1", payload: {}, mentions: ["m2"] })
      expect(socket.events().map((e) => e.id)).toEqual(["121"])
    })

    it("never delivers a cross-tenant event", async () => {
      const { hub } = await makeAdapter()
      const socket = new FakeSocket()
      await hub.join({
        socket,
        principal: principal("t1", "m1"),
        scopes: [
          { kind: "tenant", tenantId: "t1" },
          { kind: "room", tenantId: "t1", roomId: "r1" },
        ],
      })
      await hub.publish({ tenantId: "t2", type: "message.created", id: "130", roomId: "r1", payload: {} })
      expect(socket.events()).toHaveLength(0)
    })

    it("closes connections on token revoke and leaves others open", async () => {
      const { hub } = await makeAdapter()
      const revoked = new FakeSocket()
      const kept = new FakeSocket()
      await hub.join({
        socket: revoked,
        principal: principal("t1", "m1", "tok1"),
        scopes: [{ kind: "token", tenantId: "t1", tokenId: "tok1" }],
      })
      await hub.join({
        socket: kept,
        principal: principal("t1", "m2", "tok2"),
        scopes: [{ kind: "token", tenantId: "t1", tokenId: "tok2" }],
      })
      await hub.close({ tokenId: "tok1" }, "token_revoked")
      expect(revoked.closed?.reason).toBe("token_revoked")
      expect(kept.closed).toBeNull()
      await hub.publish({ tenantId: "t1", type: "message.created", id: "140", roomId: "r1", payload: {} })
      expect(revoked.events()).toHaveLength(0)
    })

    it("reconnects with since and keeps receiving live events", async () => {
      const { hub } = await makeAdapter()
      const first = new FakeSocket()
      const joined = await hub.join({
        socket: first,
        principal: principal("t1", "m1"),
        scopes: [{ kind: "room", tenantId: "t1", roomId: "r1" }],
        since: "150",
      })
      expect(joined.state.lastSeenId).toBe("150")
      await hub.close({ connectionId: joined.connectionId }, "client_gone")
      const second = new FakeSocket()
      const rejoined = await hub.join({
        socket: second,
        principal: principal("t1", "m1"),
        scopes: [{ kind: "room", tenantId: "t1", roomId: "r1" }],
        since: "150",
      })
      expect(rejoined.connectionId).not.toBe(joined.connectionId)
      await hub.publish({ tenantId: "t1", type: "message.created", id: "151", roomId: "r1", payload: {} })
      expect(second.events().map((e) => e.id)).toEqual(["151"])
    })

    it("rebuilds state after the adapter drops all in-memory state (hibernation)", async () => {
      const handle = await makeAdapter()
      const socket = new FakeSocket()
      await handle.hub.join({
        socket,
        principal: principal("t1", "m1", "tok1"),
        scopes: [{ kind: "room", tenantId: "t1", roomId: "r1" }],
        since: "160",
      })
      await handle.dropInMemoryState()
      await handle.hub.publish({ tenantId: "t1", type: "message.created", id: "161", roomId: "r1", payload: {} })
      expect(socket.events().map((e) => e.id)).toEqual(["161"])
      // Close targeting still works from the rebuilt state.
      await handle.hub.close({ tokenId: "tok1" }, "token_revoked")
      expect(socket.closed?.reason).toBe("token_revoked")
    })
  })
}
