import { z } from "@avuny/hub-zod"
import { productRegistry, resolveLimits, type LimitValues } from "@avuny/hub-contracts"

const EnvSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  PORT: z.coerce.number().int().positive().default(8787),
  DATABASE_URL: z.string().min(1),
  CORS_ORIGINS: z.string().default("http://localhost:5173"),
})

export type Env = z.infer<typeof EnvSchema> & { limits: LimitValues }

/** Parse process.env once at startup. Invalid or missing values stop the server. */
export function loadEnv(source: Record<string, string | undefined> = process.env): Env {
  const parsed = EnvSchema.parse(source)
  return { ...parsed, limits: resolveLimits(productRegistry, source) }
}
