import { createStaticConfig, parseEnv, type Config, type Env, type Secrets } from "../../core/ports/config.port.js"

export interface WorkersEnv {
  env: Env
  config: Config & Secrets
}

/** Workers Config adapter: parses the Worker env bindings with the same shared schema. */
export function createWorkersConfig(source: Record<string, unknown>): WorkersEnv {
  const env = parseEnv(source)
  return { env, config: createStaticConfig(env) }
}
