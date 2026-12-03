import { realtimeHubContract } from "../../core/ports/testkit/realtime-hub.contract.js"
import { createNodeRealtimeHub } from "./realtime.js"

realtimeHubContract("node (ws, in-process rooms)", () => {
  const hub = createNodeRealtimeHub()
  return { hub, dropInMemoryState: () => hub.simulateStateLoss() }
})
