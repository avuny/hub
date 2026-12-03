import { InMemoryRealtimeHub } from "../../core/ports/memory-realtime-hub.js"
import type { CloseTarget, JoinInput, JoinResult } from "../../core/ports/realtime-hub.port.js"

/**
 * Where a Durable Object keeps what must survive hibernation. In production this is the
 * WebSocket attachment (ctx.serializeAttachment); in tests an in-memory Map. Either way the
 * content is the same JSON the InMemoryRealtimeHub can rebuild itself from.
 */
export interface AttachmentStore {
  set(connectionId: string, json: string): void
  delete(connectionId: string): void
}

/**
 * Workers RealtimeHub skeleton: the reference room hub plus attachment persistence on every
 * state change. The shared contract suite runs against this class (room-hub.test.ts) and its
 * hibernation case proves the state round-trips through the attachment form. The Durable
 * Object wrapper in realtime.ts stays thin on top of it.
 */
export class WorkersRoomHub extends InMemoryRealtimeHub {
  constructor(private readonly attachments: AttachmentStore) {
    super()
  }

  override async join(input: JoinInput): Promise<JoinResult> {
    const result = await super.join(input)
    this.attachments.set(result.connectionId, JSON.stringify(result.state))
    return result
  }

  override async close(target: CloseTarget, reason: string): Promise<void> {
    const before = new Set((JSON.parse(this.serializeStates()) as { connectionId: string }[]).map((s) => s.connectionId))
    await super.close(target, reason)
    const after = new Set((JSON.parse(this.serializeStates()) as { connectionId: string }[]).map((s) => s.connectionId))
    for (const id of before) if (!after.has(id)) this.attachments.delete(id)
  }
}

export function createWorkersRoomHub(attachments: AttachmentStore = new Map()): WorkersRoomHub {
  return new WorkersRoomHub(attachments)
}
