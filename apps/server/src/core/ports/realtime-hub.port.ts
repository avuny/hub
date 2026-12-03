/**
 * Push layer for chat and board events (PORTS.md, ADR 0007, owner decision D8/D9).
 * Host-agnostic: the Node adapter uses plain `ws` with in-process rooms, the Workers adapter
 * one Durable Object per room with the Hibernation WebSocket API. Business code only sees this.
 *
 * Delivery semantics: at-least-once, ordered per room by the Postgres message id; clients
 * dedupe by id. Postgres is the only source of truth: this port carries no replay storage,
 * a reconnecting client catches up through the REST cursor endpoints and `since` on join only
 * tells the adapter where the connection stood.
 */

/** Structural socket so the port never names `ws` or the Workers WebSocket. */
export interface RealtimeSocket {
  send(data: string): void
  close(code?: number, reason?: string): void
}

export interface RealtimePrincipal {
  tenantId: string
  memberId: string
  /** Scoped token (`brm_`) when the connection is a bot or MCP client. */
  tokenId?: string
}

/**
 * What a connection may receive. `tenant` is read_all, `member` is read_mentioned
 * (spec scopes; `workspace` in the spec is `tenant` here, ADR 0004).
 */
export type RealtimeScope =
  | { kind: "tenant"; tenantId: string }
  | { kind: "project"; tenantId: string; projectId: string }
  | { kind: "room"; tenantId: string; roomId: string }
  | { kind: "member"; tenantId: string; memberId: string }
  | { kind: "token"; tenantId: string; tokenId: string }

export interface RealtimeEvent<TPayload = unknown> {
  tenantId: string
  type: string
  /** Postgres message id; orders events per room. */
  id: string
  roomId?: string
  projectId?: string
  payload: TPayload
  /** memberIds, for read_mentioned delivery. */
  mentions?: string[]
}

export interface JoinInput {
  socket: RealtimeSocket
  principal: RealtimePrincipal
  scopes: RealtimeScope[]
  /** Last message id the client saw; recorded in connection state for the REST catch-up. */
  since?: string
  /** Epoch ms after which the adapter closes the connection (token expiry). */
  expiresAt?: number
}

/**
 * Serializable connection state. Everything needed to resume a connection after a DO
 * eviction lives here (WebSocket attachment on Workers, connection object on Node):
 * no closures, no timers. Small on purpose.
 */
export interface RealtimeConnectionState {
  connectionId: string
  principal: RealtimePrincipal
  scopes: RealtimeScope[]
  lastSeenId?: string
  expiresAt?: number
}

export interface JoinResult {
  connectionId: string
  state: RealtimeConnectionState
}

export type CloseTarget = { connectionId: string } | { tokenId: string } | { memberId: string }

export interface RealtimeHub {
  /** Registers a connection after the adapter authenticated the upgrade (same path as REST). */
  join(input: JoinInput): Promise<JoinResult>
  /** Delivers to every joined connection whose scopes cover the event. Call after the DB commit. */
  publish(event: RealtimeEvent): Promise<void>
  /** Delivers to every connection with a scope covering `scope`. */
  pushToScope(scope: RealtimeScope, event: RealtimeEvent): Promise<void>
  /** Closes connections on token revoke, expiry or role change. */
  close(target: CloseTarget, reason: string): Promise<void>
}

/** True when `scope` covers the event for live publish routing. Never crosses tenants. */
export function scopeCoversEvent(scope: RealtimeScope, event: RealtimeEvent, principal: RealtimePrincipal): boolean {
  if (scope.tenantId !== event.tenantId || principal.tenantId !== event.tenantId) return false
  switch (scope.kind) {
    case "tenant":
      return true
    case "project":
      return event.projectId !== undefined && event.projectId === scope.projectId
    case "room":
      return event.roomId !== undefined && event.roomId === scope.roomId
    case "member":
      return scope.memberId === principal.memberId && (event.mentions ?? []).includes(principal.memberId)
    case "token":
      return principal.tokenId !== undefined && scope.tokenId === principal.tokenId
  }
}

/** True when `held` covers `target` for pushToScope. Wider kinds cover narrower ones. */
export function scopeCoversScope(held: RealtimeScope, target: RealtimeScope): boolean {
  if (held.tenantId !== target.tenantId) return false
  if (held.kind === "tenant") return true
  if (held.kind === target.kind) {
    if (held.kind === "project" && target.kind === "project") return held.projectId === target.projectId
    if (held.kind === "room" && target.kind === "room") return held.roomId === target.roomId
    if (held.kind === "member" && target.kind === "member") return held.memberId === target.memberId
    if (held.kind === "token" && target.kind === "token") return held.tokenId === target.tokenId
    return false
  }
  return false
}

/** Wire format on the socket: one JSON object per event. */
export function encodeEvent(event: RealtimeEvent): string {
  return JSON.stringify(event)
}
