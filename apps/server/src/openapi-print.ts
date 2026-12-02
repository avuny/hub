import { createApp } from "./app.js"

// Prints the OpenAPI document. The web client is generated from it (pnpm codegen, once wired in P1).
const res = await createApp({ corsOrigins: [] }).request("/openapi.json")
console.log(JSON.stringify(await res.json(), null, 2))
