import type { Context } from "hono"
import type { Result } from "@avuny/hub-utils"

/** Maps a service error code to an HTTP status. Each module owns one map (see error-map.ts in the module). */
export type ErrorMap<E extends string> = Record<E, 400 | 401 | 403 | 404 | 409 | 422 | 429 | 500>

/** Error bodies are always `{ error, message }` (spec section 5). */
export function handleResult<T, E extends string>(
  c: Context,
  result: Result<T, E>,
  errorMap: ErrorMap<E>,
  okStatus: 200 | 201 = 200
) {
  if (result.success) return c.json(result.data as object, okStatus)
  return c.json({ error: result.error, message: result.msg }, errorMap[result.error])
}
