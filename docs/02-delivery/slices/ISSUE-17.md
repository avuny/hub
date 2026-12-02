# P1-ARCH-01 — Host ports and adapter skeletons

| Field | Value |
|---|---|
| GitHub issue | [#17](https://github.com/avuny/hub/issues/17) |
| Status/owner | Always verify current issue state and exact `bot:*` label before starting |
| Prerequisites | After scaffold #3; parallel with #6; before #7/#8. |

## Outcome and bounded scope

Define RealtimeHub, Db with real transaction runner, Jobs, Config/Secrets, RateLimiter, Clock and testkit. Node adapters: pg pool, ws, env config, scheduler, in-memory limiter. Workers entry/skeleton with DO RealtimeHub. `createApp(deps)` host-independent. Extend purity check to forbid platform APIs/env in core/modules.

## Acceptance criteria

Health route works via both entries; root checks/integration pass; RealtimeHub suite passes on Node and Workers skeleton as applicable; forbidden-import fixtures fail purity check; `process.env` only in Node adapter/env schema.

## Delivery rules

- Read root `AGENTS.md`, relevant `.agents/` rules and current issue/comments.
- Inspect code/tests; this digest is guidance, not proof of implementation status.
- Stay within issue scope; don't absorb adjacent features.
- Update contracts/registry/en+ar/events lock, schema/migrations, module status and ADRs as applicable.
- Run applicable unit, real DB integration, core-boundary, adapter-contract and Playwright tests.
- One PR to `dev`; include issue link and evidence; hand off Done / Next / Needs.
