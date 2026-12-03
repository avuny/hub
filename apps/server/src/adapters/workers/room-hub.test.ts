import { realtimeHubContract } from "../../core/ports/testkit/realtime-hub.contract.js"
import { createWorkersRoomHub } from "./room-hub.js"

realtimeHubContract("workers skeleton (DO room hub with attachments)", () => {
  const hub = createWorkersRoomHub()
  return { hub, dropInMemoryState: () => hub.simulateStateLoss() }
})
