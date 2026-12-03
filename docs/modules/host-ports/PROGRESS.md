# PROGRESS: Host ports and adapters

| | |
|---|---|
| Spec | [SPEC.md](./SPEC.md) v1.0 |
| Last updated | 2026-12-03 |
| Owner | Avuny-Bot-008 |
| Issue | #17 |
| Current phase | done (PR open) |
| Tasks done | 6 / 6 |
| Gates passed | 2 / 2 (local); test:int runs in CI |

## Next action
> Wait for review and merge of the #17 PR, then take #6 (data model).

## Status board
| Phase | Title | Tasks | Gate | Status |
|---|---|---|---|---|
| P1a-0 | Host ports and adapter skeletons | 6 | typecheck+lint+test+check:core | [x] |

## Tasks
| ID | Task | Done when | Status |
|---|---|---|---|
| T1 | Port interfaces in core/ports (RealtimeHub, Db, Jobs, Config, Secrets, RateLimiter, Clock) | files exist, typecheck green | [x] |
| T2 | RealtimeHub contract suite in core/ports/testkit (7 cases incl. hibernation) | suite written, used by both adapters | [x] |
| T3 | Node adapters (config, db, realtime, jobs, rate-limiter) wired in entry.node.ts | unit tests green, entry builds | [x] |
| T4 | Workers skeleton (room hub, DO class, config, db/jobs stubs, wrangler.jsonc, entry.workers.ts) | compiles, contract suite passes | [x] |
| T5 | createApp(deps) takes ports; env.ts/index.ts removed | app.ts imports no adapters | [x] |
| T6 | check-core-purity.mjs host boundary + fixture test; PORTS.md, ADR 0007, SPEC, REGISTRY updated | fixture test red/green proven | [x] |

## Decision log
| ID | Decision (default applied) | Status | Owner response and date |
|---|---|---|---|
| D-1 | Node Db adapter wraps the repo's postgres.js client, not the `pg` package from the issue sketch | applied, recorded in ADR 0007 | deviation allowed by issue item 1 ("fix exact signatures") |
| D-2 | Workers contract run uses the attachment-backed room hub in plain vitest; wrangler pool run belongs to spike #18 | applied, recorded in ADR 0007 | skeleton scope per issue item 4 |

## Verification log
| Date | Task | Command | Result |
|---|---|---|---|
| 2026-12-03 | all | `pnpm turbo typecheck lint test --concurrency=2` | 21 tasks green, 31 server unit tests pass |
| 2026-12-03 | T6 | `pnpm check:core` | passed; impure fixture exits 1 |
