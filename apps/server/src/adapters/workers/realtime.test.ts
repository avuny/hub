import { beforeEach, describe, expect, it, vi } from "vitest"

// The Workers runtime is not available in the Node unit project, so the three platform pieces
// the Durable Object touches are replaced by fakes: the base class, WebSocketPair and the
// state's socket list. The class under test is the real RealtimeRoomDurableObject.
vi.mock("cloudflare:workers", () => ({
  DurableObject: class {
    constructor(
      public ctx: unknown,
      public env: unknown
    ) {}
  },
}))

class FakeWs {
  sent: string[] = []
  closed: { code?: number; reason?: string } | null = null
  attachment: unknown = null
  send(d: string) {
    this.sent.push(d)
  }
  close(code?: number, reason?: string) {
    this.closed = { code, reason }
  }
  serializeAttachment(v: unknown) {
    // structured clone: only serializable state survives, like the real runtime
    this.attachment = JSON.parse(JSON.stringify(v))
  }
  deserializeAttachment() {
    return this.attachment
  }
}

// Node's Response refuses status 101, which Workers allow for websocket upgrades.
class FakeResponse {
  status: number
  webSocket: unknown
  constructor(
    public body: unknown,
    init: { status?: number; webSocket?: unknown } = {}
  ) {
    this.status = init.status ?? 200
    this.webSocket = init.webSocket
  }
}

let created: FakeWs[]
beforeEach(() => {
  created = []
  vi.stubGlobal("Response", FakeResponse)
  vi.stubGlobal(
    "WebSocketPair",
    class {
      0 = new FakeWs()
      1 = new FakeWs()
      constructor() {
        created.push(this[1])
      }
    }
  )
})

const { RealtimeRoomDurableObject } = await import("./realtime.js")
type DO = InstanceType<typeof RealtimeRoomDurableObject>

const grant = {
  principal: { tenantId: "t1", memberId: "m1" },
  scopes: [{ kind: "room", tenantId: "t1", roomId: "r1" }] as const,
}

class AuthedRoom extends RealtimeRoomDurableObject {
  protected override authenticate() {
    return Promise.resolve({ principal: grant.principal, scopes: [...grant.scopes] })
  }
}

function makeCtx(sockets: FakeWs[] = []) {
  return { getWebSockets: () => sockets, acceptWebSocket: (ws: FakeWs) => void sockets.push(ws) }
}
const upgrade = () => new Request("https://room.test/ws", { headers: { Upgrade: "websocket" } })
const event = { tenantId: "t1", type: "message.created", id: "1", roomId: "r1", payload: {} }
const hubOf = (o: DO) => (o as unknown as { hub: { publish: (e: typeof event) => Promise<void> } }).hub

describe("RealtimeRoomDurableObject lifecycle", () => {
  it("rejects non-websocket requests and, by default, unauthenticated upgrades", async () => {
    const room = new RealtimeRoomDurableObject(makeCtx() as never, {})
    expect((await room.fetch(new Request("https://room.test/ws"))).status).toBe(426)
    expect((await room.fetch(upgrade())).status).toBe(401)
  })

  it("joins the accepted socket, writes its attachment and delivers a publish", async () => {
    const ctx = makeCtx()
    const room = new AuthedRoom(ctx as never, {})
    const res = await room.fetch(upgrade())
    expect(res.status).toBe(101)
    const server = (ctx.getWebSockets() as FakeWs[])[0]!
    expect(server.attachment).toMatchObject({ connectionId: "conn_1", state: { principal: grant.principal } })
    await hubOf(room).publish(event)
    expect(server.sent).toHaveLength(1)
    expect(JSON.parse(server.sent[0]!)).toMatchObject({ id: "1" })
  })

  it("rebuilds from attachments after hibernation and keeps delivering", async () => {
    const ctx = makeCtx()
    const first = new AuthedRoom(ctx as never, {})
    await first.fetch(upgrade())
    const sockets = ctx.getWebSockets() as FakeWs[]
    // Eviction: a new instance with an empty heap, same sockets the runtime kept.
    const woke = new AuthedRoom(makeCtx(sockets) as never, {})
    await hubOf(woke).publish(event)
    expect(sockets[0]!.sent).toHaveLength(1)
    // A new join after waking must not reuse the restored connection id.
    await woke.fetch(upgrade())
    expect((sockets[1]!.attachment as { connectionId: string }).connectionId).toBe("conn_2")
  })

  it("drops the connection on close and on error", async () => {
    const ctx = makeCtx()
    const room = new AuthedRoom(ctx as never, {})
    await room.fetch(upgrade())
    await room.fetch(upgrade())
    const [a, b] = ctx.getWebSockets() as FakeWs[]
    await room.webSocketClose(a! as never, 1001, "bye")
    await room.webSocketError(b! as never)
    await hubOf(room).publish(event)
    expect(a!.sent).toHaveLength(0)
    expect(b!.sent).toHaveLength(0)
  })

  it("ignores inbound frames", () => {
    const room = new AuthedRoom(makeCtx() as never, {})
    expect(() => room.webSocketMessage()).not.toThrow()
  })
})
