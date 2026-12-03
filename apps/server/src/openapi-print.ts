import { createStaticConfig, parseEnv } from "./core/ports/config.port.js"
import { createApp } from "./app.js"

// Prints the OpenAPI document. The web client is generated from it (pnpm codegen, once wired in P1).
const config = createStaticConfig(parseEnv({ DATABASE_URL: "postgres://localhost/print" }))
const res = await createApp({ config }).request("/openapi.json")
console.log(JSON.stringify(await res.json(), null, 2))
