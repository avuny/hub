# API and Integration Standards

## HTTP API

- REST base `/api/v1`; OpenAPI at `/openapi.json` (3.1 in product spec).
- Request/response/error/token/MCP shapes live in `packages/contracts`.
- Hono + zod-openapi routes; shared error body `{ error, message }`.
- Workspace URL vocabulary remains `/workspaces/...`; core code and permissions use `tenant`.
- Cross-tenant resources return 404; permission failure within tenant 403; invalid input 422; limit breach 409 `limit_reached`; stale version write 409 with latest version context.

## P1 endpoint areas

Auth magic-link request/verify, refresh, sign-out and current principal; workspace/project CRUD, limits and activity; permissions, roles and role assignments; members/bot identities; token mint/list/revoke/rotate; email/username invites. Exact route/permission details live in the assigned issue and contracts. Do not resurrect the old flat room-group scope table as the current auth model.

## P1.5 chat API

REST supports chat-group lifecycle, message post/history/mentions, decisions, summary config/current/version/pending/patch/verify/proposals, cursor and digest. API may say `/rooms/...` while UI says chat group. REST remains usable without live WebSocket; socket is delivery, not durable history.

## WebSocket

Socket upgrade uses same session or `brm_` principal as REST. Event contracts live in `packages/contracts`. Filter by tenant and scope. At-least-once delivery with stable-ID deduplication is acceptable. Reconnect sends `since`, replay comes from PostgreSQL, then live delivery continues. Exact route/envelope/heartbeat is fixed by slice and tests; do not invent two protocols.

## MCP

P3 exposes one Streamable HTTP endpoint. Tools call the same services and permission checks as REST. Read tools are annotated read-only; write operations are marked writes. P3 uses bearer tokens; P3.1 adds OAuth 2.1 behind the same authentication/authorization model. Verify current vendor client requirements during implementation; the source spec's connector matrix is dated.

## GitHub integration and client generation

Earlier scope includes rendering GitHub issue/PR links in chat and optional GitHub refs on cards; no two-way sync is specified. Keep credentials server-side. `pnpm codegen` generates typed web client from OpenAPI; CI checks deterministic freshness. Feature `<module>-api.ts` files are the direct client boundary.
