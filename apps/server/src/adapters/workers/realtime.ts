/// <reference types="@cloudflare/workers-types" />
import { DurableObject } from "cloudflare:workers"
import { createWorkersRoomHub, type AttachmentStore } from "./room-hub.js"

/**
 * One Durable Object per room (PORTS.md host A). Skeleton: the hibernation-safe hub logic is
 * WorkersRoomHub and runs in the shared contract suite today; this class wires it to the
 * Hibernation WebSocket API. Authentication of the upgrade lands with #8, the room routing
 * with the chat slice (#19+).
 *
 * TODO(#18 spike): prove hibernation, the attachment round-trip and the CPU cap on the
 * Workers Free plan against a real DO with wrangler dev / the Workers vitest pool.
 */
export class RealtimeRoomDurableObject extends DurableObject {
  private readonly attachments: AttachmentStore = {
    set: (connectionId, json) => {
      const ws = this.connections.get(connectionId)
      ws?.serializeAttachment({ connectionId, state: JSON.parse(json) })
    },
    delete: (connectionId) => {
      this.connections.delete(connectionId)
    },
  }
  private readonly hub = createWorkersRoomHub(this.attachments)
  private readonly connections = new Map<string, WebSocket>()

  async fetch(request: Request): Promise<Response> {
    if (request.headers.get("Upgrade") !== "websocket") {
      return new Response("expected websocket", { status: 426 })
    }
    const pair = new WebSocketPair()
    const [client, server] = Object.values(pair) as [WebSocket, WebSocket]
    this.ctx.acceptWebSocket(server)
    // Auth (#8) resolves principal, scopes and since from the same code path as REST.
    return new Response(null, { status: 101, webSocket: client })
  }

  webSocketClose(ws: WebSocket, code: number, reason: string): void {
    const attachment = ws.deserializeAttachment() as { connectionId?: string } | null
    if (attachment?.connectionId) {
      void this.hub.close({ connectionId: attachment.connectionId }, reason || `code_${code}`)
    }
  }
}
