import { readFileSync } from "node:fs"
import { WebSocketServer } from "ws"

// Fixture for purity-check.test.ts: business code must never do any of this.
export const secret = process.env.SECRET_KEY
export const read = readFileSync
export const server = WebSocketServer
