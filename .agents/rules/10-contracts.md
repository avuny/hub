# Rule: contracts and the registry

- Contracts live in `packages/contracts/src/<module>/`: `constants.ts`, `errors.ts`, `schemas.ts` (zod, via `@avuny/hub-zod`), `locales/{en,ar}.json`, `index.ts`. Infer types with `z.infer`. No Node, DOM or DB imports.
- The registry (`src/product.registry.ts`) lists modules and actions. A new action with `permission: true` creates the permission `<action>:<module>` (module key hyphenated). An `event` adds an activity log action `<resource>.<action>`. Add it, then run the events lock update (AGENTS.md section 5).
- Permission keys are code, not data. A typo in a route key throws at startup (`parsePermissionKey`).
- Every domain error code appears in: `errors.ts`, the route `responses`, the module error map, and both locale files.
- Locale placeholders use single braces `{name}`.
- After changing a route or contract, regenerate the OpenAPI and the web client (the generator is added in P1; until then `pnpm --filter @avuny/hub-server openapi:print`).
