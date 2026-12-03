# Rule: architecture and layering

Dependency direction: `contracts` <- `server`, `contracts` <- `web`. `db` <- `server` only. Web never imports server code. Contracts import nothing from server, web or db.

Server module layout (`apps/server/src/modules/<name>/`):

```
<name>.contract.ts?  (or in packages/contracts/src/<name>/: preferred for anything the web or MCP also uses)
<name>.repository.ts     aggregate repository, only place with Drizzle queries
<name>.service.ts        business rules, returns Result<T,E>, takes ports (PermissionChecker, Limits, ActivityLog) as deps
<name>.errors.ts         error codes (the module vocabulary)
<name>.error-map.ts      error code -> HTTP status
<name>.routes.ts         closure factory: createXRoutes(deps) returns an OpenAPIHono router
deps.ts                  wires real implementations
__tests__/ or *.test.ts  unit specs with fakes; *.int.test.ts route tests on the real test DB
SPEC.md                  short module spec linking the hub spec section
```

The health module (`modules/health`) is the minimal reference for routes. P1 builds the first full module; the first merged full module becomes the reference pattern (the issue says which).

Web feature layout (`apps/web/src/hub/features/<name>/` for Hub screens, `apps/web/src/shell/` for core-shaped pieces; lower layers never import higher ones). `docs/templates/MODULE-LAYOUT.md` is the authoritative path table; if this file and that one differ, that one wins:

```
lib/        pure functions and tests, no API, no navigation
components/ tiny presentational pieces, no API
<name>-api.ts  generated client and normalizers, no UI
forms/ list/ details/  views (pure) and containers (glue)
index.ts    public surface: components and types only
```

Features never navigate: they call callbacks; routes decide where to go. Every folder has an `index.ts` barrel.
