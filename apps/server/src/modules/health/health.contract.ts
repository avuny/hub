import { z } from "@avuny/hub-zod"

export const HealthResponseSchema = z.object({
  status: z.literal("ok"),
  db: z.enum(["up", "down", "unchecked"]),
})
export type HealthResponse = z.infer<typeof HealthResponseSchema>
