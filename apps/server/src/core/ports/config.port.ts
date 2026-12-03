import { z } from "@avuny/hub-zod"

/**
 * The one env schema every host parses (PORTS.md "Config and secrets"). Adapters read the raw
 * source (the Node env source, the Worker env bindings) and parse it with this schema;
 * core and modules only ever see the `Config` port. Add a key here, never a second schema.
 */
export const EnvSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  PORT: z.coerce.number().int().positive().default(8787),
  DATABASE_URL: z.string().min(1),
  CORS_ORIGINS: z.string().default("http://localhost:5173"),
})

export type Env = z.infer<typeof EnvSchema>
export type ConfigKey = keyof Env

/** Typed read access to parsed configuration. Services receive this port, never raw env. */
export interface Config {
  get<K extends ConfigKey>(key: K): Env[K]
}

/**
 * Same shape as Config, for values that must never be logged (tokens, signing keys).
 * A separate port so a logger-wrapped Config can never leak a secret by accident.
 */
export interface Secrets {
  get(key: ConfigKey): string
}

/** Parses any raw string map (Node env, Worker env bindings) into the shared env shape. */
export function parseEnv(source: Record<string, unknown>): Env {
  return EnvSchema.parse(source)
}

/** Small in-memory Config/Secrets pair for tests and for adapters that already parsed env. */
export function createStaticConfig(env: Env): Config & Secrets {
  return {
    get: (key: ConfigKey) => env[key],
  } as Config & Secrets
}
