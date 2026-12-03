/// <reference types="@cloudflare/workers-types" />
import { DurableObject } from "cloudflare:workers"
import type { JoinInput, RealtimeConnectionState, RealtimeSocket } from "../../core/ports/realtime-hub.port.js"
import { createWorkersRoomHub, type AttachmentStore } from "./room-hub.js"

/** What the hub keeps on a WebSocket between hibernations (ws.serializeAttachment). */
interface SocketAttachment {
  connectionId: string
  state: RealtimeConnectionState
}

/** Everything `join` needs except the socket, which this class owns. */
export type JoinGrant = Omit<JoinInput, "socket">

const asRealtimeSocket = (ws: WebSocket): RealtimeSocket => ({
  send: (data) => ws.send(data),
  close: (code, reason) => {
    try {
      ws.close(code, reason)
    } catch {
      // already closed by the peer: nothing left to do
    }
  },
})

/**
 * One Durable Object per room (PORTS.md host A). Wires WorkersRoomHub to the Hibernation
 * WebSocket API: fetch() joins the accepted socket and writes its state as the socket
 * attachment; the constructor rebuilds the hub from the attachments of the sockets the runtime
 * kept alive; close and error handlers drop the connection.
 *
 * Authentication of the upgrade lands with #8, the room routing with the chat slice (#19+).
 * Until then `authenticate` refuses every upgrade (401), so the skeleton can never accept an
 * unauthenticated socket. #8 overrides it with the same principal and scope code path as REST.
 *
 * TODO(#18 spike): prove real hibernation, the attachment round-trip and the CPU cap on the
 * Workers Free plan against a real DO with wrangler dev / the Workers vitest pool. The unit
 * test (realtime.test.ts) covers this class against fakes for the Workers runtime APIs only.
 */
export class RealtimeRoomDurableObject extends DurableObject {
  private readonly connections = new Map<string, WebSocket>()
  private readonly attachments: AttachmentStore = {
    set: (connectionId, json) => {
      this.connections.get(connectionId)?.serializeAttachment({
        connectionId,
        state: JSON.parse(json) as RealtimeConnectionState,
      } satisfies SocketAttachment)
    },
    delete: (connectionId) => {
      this.connections.delete(connectionId)
    },
  }
  private readonly hub = createWorkersRoomHub(this.attachments)

  constructor(ctx: DurableObjectState, env: unknown) {
    super(ctx, env as never)
    // After hibernation the heap is empty but the runtime kept the sockets: rebuild from attachments.
    for (const ws of this.ctx.getWebSockets()) {
      const attachment = ws.deserializeAttachment() as SocketAttachment | null
      if (!attachment?.state) continue
      this.connections.set(attachment.connectionId, ws)
      this.hub.restoreConnection(attachment.state, asRealtimeSocket(ws))
    }
  }

  /** Resolves principal and scopes for an upgrade; null refuses it. Replaced by #8. */
  // eslint-disable-next-line @typescript-eslint/no-unused-vars -- the parameter is the override contract for #8
  protected authenticate(_request: Request): Promise<JoinGrant | null> {
    return Promise.resolve(null)
  }

  async fetch(request: Request): Promise<Response> {
    if (request.headers.get("Upgrade") !== "websocket") {
      return new Response("expected websocket", { status: 426 })
    }
    const grant = await this.authenticate(request)
    if (!grant) return new Response("unauthorized", { status: 401 })

    const pair = new WebSocketPair()
    const [client, server] = Object.values(pair) as [WebSocket, WebSocket]
    this.ctx.acceptWebSocket(server)
    const { connectionId } = await this.hub.join({ ...grant, socket: asRealtimeSocket(server) })
    // join() persisted the state through the attachment store; it needs the socket registered first.
    this.connections.set(connectionId, server)
    server.serializeAttachment({ connectionId, state: this.stateOf(connectionId) } satisfies SocketAttachment)
    return new Response(null, { status: 101, webSocket: client })
  }

  /** Clients only receive pushes; inbound frames are ignored until the chat slice defines them. */
  webSocketMessage(): void {}

  async webSocketClose(ws: WebSocket, code: number, reason: string): Promise<void> {
    await this.dropSocket(ws, reason || `code_${code}`)
  }

  async webSocketError(ws: WebSocket): Promise<void> {
    await this.dropSocket(ws, "error")
  }

  private async dropSocket(ws: WebSocket, reason: string): Promise<void> {
    const attachment = ws.deserializeAttachment() as SocketAttachment | null
    if (attachment?.connectionId) await this.hub.close({ connectionId: attachment.connectionId }, reason)
  }

  private stateOf(connectionId: string): RealtimeConnectionState {
    const states = JSON.parse(this.hub.serializeStates()) as RealtimeConnectionState[]
    const state = states.find((s) => s.connectionId === connectionId)
    if (!state) throw new Error(`no state for ${connectionId}`)
    return state
  }
}
