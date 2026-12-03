import {
  encodeEvent,
  scopeCoversEvent,
  scopeCoversScope,
  type CloseTarget,
  type JoinInput,
  type JoinResult,
  type RealtimeConnectionState,
  type RealtimeEvent,
  type RealtimeHub,
  type RealtimeScope,
  type RealtimeSocket,
} from "./realtime-hub.port.js"

interface LiveConnection {
  state: RealtimeConnectionState
  socket: RealtimeSocket
}

/**
 * Reference RealtimeHub: in-process rooms over structural sockets, no platform imports.
 * The Node adapter uses it as is; the Workers skeleton persists each connection's state as a
 * WebSocket attachment and rebuilds this hub from it (PORTS.md "Hibernation-safe state").
 *
 * `simulateStateLoss` is the hibernation proof: it keeps only the JSON-serialized connection
 * states (what a DO attachment would hold) and the transport sockets (what the host keeps),
 * and drops everything else. The shared contract suite calls it through `dropInMemoryState`.
 */
export class InMemoryRealtimeHub implements RealtimeHub {
  private connections = new Map<string, LiveConnection>()
  private counter = 0

  join(input: JoinInput): Promise<JoinResult> {
    const connectionId = `conn_${++this.counter}`
    const state: RealtimeConnectionState = {
      connectionId,
      principal: input.principal,
      scopes: input.scopes,
      lastSeenId: input.since,
      expiresAt: input.expiresAt,
    }
    this.connections.set(connectionId, { state, socket: input.socket })
    return Promise.resolve({ connectionId, state })
  }

  publish(event: RealtimeEvent): Promise<void> {
    for (const conn of this.live()) {
      if (conn.state.scopes.some((s: RealtimeScope) => scopeCoversEvent(s, event, conn.state.principal))) {
        conn.socket.send(encodeEvent(event))
      }
    }
    return Promise.resolve()
  }

  pushToScope(scope: RealtimeScope, event: RealtimeEvent): Promise<void> {
    for (const conn of this.live()) {
      if (conn.state.scopes.some((held) => scopeCoversScope(held, scope))) {
        conn.socket.send(encodeEvent(event))
      }
    }
    return Promise.resolve()
  }

  close(target: CloseTarget, reason: string): Promise<void> {
    for (const conn of this.live()) {
      const hit =
        ("connectionId" in target && conn.state.connectionId === target.connectionId) ||
        ("tokenId" in target && conn.state.principal.tokenId === target.tokenId) ||
        ("memberId" in target && conn.state.principal.memberId === target.memberId)
      if (hit) {
        conn.socket.close(1000, reason)
        this.connections.delete(conn.state.connectionId)
      }
    }
    return Promise.resolve()
  }

  /**
   * Rebuilds one connection from its serialized state after the heap was lost (a Durable Object
   * woke from hibernation). Not part of the port: only host adapters call it.
   */
  restoreConnection(state: RealtimeConnectionState, socket: RealtimeSocket): void {
    this.connections.set(state.connectionId, { state, socket })
    const n = Number(/^conn_(\d+)$/.exec(state.connectionId)?.[1])
    if (Number.isFinite(n) && n > this.counter) this.counter = n
  }

  /** Serializes every connection state: exactly what a WebSocket attachment can hold. */
  serializeStates(): string {
    return JSON.stringify([...this.connections.values()].map((c) => c.state))
  }

  /** Test hook for the contract suite. Sockets stay (the host keeps them); the heap goes. */
  simulateStateLoss(): Promise<void> {
    const sockets = new Map([...this.connections.values()].map((c) => [c.state.connectionId, c.socket]))
    const states = JSON.parse(this.serializeStates()) as RealtimeConnectionState[]
    this.connections = new Map()
    for (const state of states) {
      const socket = sockets.get(state.connectionId)
      if (socket) this.connections.set(state.connectionId, { state, socket })
    }
    return Promise.resolve()
  }

  private live(): LiveConnection[] {
    const now = Date.now()
    const out: LiveConnection[] = []
    for (const conn of this.connections.values()) {
      if (conn.state.expiresAt !== undefined && conn.state.expiresAt <= now) {
        conn.socket.close(1000, "expired")
        this.connections.delete(conn.state.connectionId)
      } else {
        out.push(conn)
      }
    }
    return out
  }
}
