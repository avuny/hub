---
name: contracts-module
description: Add a contract module (schemas, error codes, locales) and its registry entry
---

# Contracts module

Folder: `packages/contracts/src/<name>/`

```ts
// constants.ts
export const PROJECT_KEY_PATTERN = /^[A-Z][A-Z0-9]{1,9}$/
// errors.ts
export const PROJECT_ERRORS = ["project_not_found", "project_key_taken", "limit_reached"] as const
export type ProjectError = (typeof PROJECT_ERRORS)[number]
// schemas.ts
import { z } from "@avuny/hub-zod"
export const CreateProjectBodySchema = z.object({
  name: z.string().min(1).max(100),
  key: z.string().regex(PROJECT_KEY_PATTERN),
  template: z.enum(["kanban", "scrum"]),
  goal: z.string().max(500).default(""),
})
export type CreateProjectBody = z.infer<typeof CreateProjectBodySchema>
```

Add `locales/en.json` and `locales/ar.json` with the same keys (single-brace placeholders) and a parity test. Export from the folder `index.ts` and from `src/index.ts`. Then the registry entry (rule `10-contracts.md`).
