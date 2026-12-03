import { productRegistry, resolveLimits, type LimitValues } from "@avuny/hub-contracts"
import { createStaticConfig, parseEnv, type Config, type Env, type Secrets } from "../../core/ports/config.port.js"

export interface NodeEnv {
  env: Env
  config: Config & Secrets
  limits: LimitValues
}

/**
 * The only place `process.env` is read for configuration (issue #17 acceptance). Parses once
 * with the shared schema in core/ports; invalid or missing values stop the server.
 */
export function loadNodeEnv(source: Record<string, string | undefined> = process.env): NodeEnv {
  const env = parseEnv(source)
  return { env, config: createStaticConfig(env), limits: resolveLimits(productRegistry, source) }
}
