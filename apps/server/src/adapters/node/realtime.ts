import type { IncomingMessage } from "node:http"
import type { WebSocket, WebSocketServer } from "ws"
import { InMemoryRealtimeHub } from "../../core/ports/memory-realtime-hub.js"
import type { JoinInput, RealtimeHub, RealtimeSocket } from "../../core/ports/realtime-hub.port.js"

/** Node RealtimeHub adapter: plain `ws` transport, in-process rooms via the reference hub. */
export function createNodeRealtimeHub(): InMemoryRealtimeHub {
  return new InMemoryRealtimeHub()
}

export interface UpgradeRequest {
  url: string | undefined
  headers: IncomingMessage["headers"]
}

/** Authenticates the upgrade (session or brm_ token, same path as REST) and builds the join. */
export type ResolveJoin = (request: UpgradeRequest) => Promise<Omit<JoinInput, "socket"> | null>

/**
 * Bridges a ws WebSocketServer into the RealtimeHub port. Not mounted by entry.node.ts yet:
 * the /ws route and `resolve` land with authentication (#8) and the chat slice (#19+).
 */
export function attachRealtimeServer(deps: { wss: WebSocketServer; hub: RealtimeHub; resolve: ResolveJoin }): void {
  deps.wss.on("connection", (ws: WebSocket, req: IncomingMessage) => {
    void (async () => {
      const join = await deps.resolve({ url: req.url, headers: req.headers })
      if (!join) {
        ws.close(4401, "unauthorized")
        return
      }
      const socket: RealtimeSocket = {
        send: (data) => ws.send(data),
        close: (code, reason) => ws.close(code, reason),
      }
      await deps.hub.join({ ...join, socket })
    })()
  })
}
