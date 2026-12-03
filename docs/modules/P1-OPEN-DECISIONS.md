# P1 open decisions and contradictions

Written while filling the P1 module specs (2026-12-03). Nothing here blocks a bot: every item has a default that the SPECs already apply. Owner items need Khaled's answer; technical items (C) are for the owning bot to confirm on Fleet Sync (#4). When an answer arrives, update the SPEC decision row, the module PROGRESS decision log and `docs/spec/DECISIONS-SINCE-V2.0.md`.

## A. Contradictions or gaps between sources (and what the SPECs did)

| ID | Where | Problem | What the SPECs apply |
|---|---|---|---|
| C1 | Spec 5.1 vs issue #9 | Spec writes `/projects/{pid}`; issue keeps `/workspaces/{wid}/projects/{pid}` | Issue wins (workspace-scoped paths) |
| C2 | Spec 4.3 vs registry and issues #10, #15 | No endpoint to remove a member, but `delete:member` exists and the web issue needs removal | Added `DELETE /identities/{id}` |
| C3 | `check:core` vs core tables | Core folders may not import `@avuny/hub-db`, yet core tables live in `packages/db` | Core service plus repository interface in `core/`, Drizzle implementation in `apps/server/src/repositories/` (P1-CONVENTIONS section 2). Bot-008 to confirm before the first core service |
| C4 | Issue #11 vs core plan decision 5 | Tokens are "core-shaped" in the issue header but `hub_tokens` and promoted to core only later | Code in `modules/tokens`, strategy interface in `core/auth` |
| C5 | Issue #6 acceptance vs system roles | "every table except users and sessions has `tenant_id not null`" but system roles have a null tenant | Column exists on all; nullable only on `core_roles` and `core_role_permissions` |
| C6 | Issue #8 `PermissionSnapshot` vs scoped assignments | The flat snapshot (statements plus `isOwner`) cannot express project-scoped grants | `MyPermissions` adds `scoped: [{ scope, statements }]` |
| C7 | Issue #12 | No endpoint for accepting an email link, though "accepting signs the person in" | Added `POST /invites/accept` (and `/me/invites*`) |
| C8 | Issue #6 | No table for magic links (needed by #7) | `core_magic_links` added to auth SPEC section 5 |
| C9 | Issue #6 | `core_invitations` has no `declined` status or timestamps | Added (invites SPEC section 5) |
| C10 | Issue #8 (cache 60 s with invalidation) vs ADR 0007 (Workers isolates) | In-memory invalidation does not cross isolates, so "revoke takes effect on the next request" fails on Workers | TTL from config: 60 on Node, 0 on Workers (decision A5). Token validity is never cached |
| C11 | Spec section 11 "admin actions need a session, never a bot token" vs the next bullet and issue #11 (tokens mint tokens, bots can be granted `manage:token`) | Contradiction | Permission based, bots lack these by default (decision T5) |
| C12 | Spec 3B rule 4 and 4.4 (GitHub OAuth, "not built in v1") vs Q8 | Stale text | Q8 wins: magic link only (PR #27 flags the stale lines; this PR does not depend on it) |
| C13 | `MODULE-LAYOUT.md` vs `.agents/rules/00-architecture.md` | Web path `src/hub/features/<mod>/` vs `src/features/<mod>-module/`; error file `<mod>.errors.ts` vs `<mod>.error-map.ts` | Layout file for paths, both files for errors (`errors.ts` codes, `error-map.ts` statuses); resolved in this PR: `.agents/rules/00-architecture.md`, `.agents/rules/30-web-features.md` and `docs/FRONTEND.md` now use `src/hub/features/<name>/` and list both `errors.ts` and `error-map.ts` |
| C14 | Registry limits vs Fleet Sync | Workspace chat group limit env is `HUB_MAX_WORKSPACE_CHAT_GROUPS` in the registry and `HUB_MAX_CHAT_GROUPS_PER_WORKSPACE` in the #19 note | P1.5 concern, not in these specs. Pick one when #19 starts |
| C15 | `ErrorMap` type vs invites | `email_failed` needs 502, the type allows 400 to 429 and 500 only | Add `502` to the union (INV-01) |

## B. Decisions for the owner (defaults already applied)

| ID | Question | Default | Where |
|---|---|---|---|
| W1 | Delete a workspace or transfer ownership in P1? | No | workspaces W1, members M5 |
| W3 | May a member who only has a project-scoped role read the workspace name? | Yes (membership is enough) | workspaces |
| P1 | Do archived projects count toward the 10 project limit? | No, key stays reserved | projects |
| P2 | Should the Member role get `archive:project`? | No | projects |
| M2 | Do bots count toward the 50 member limit? | Yes | members |
| M1 | Who sees member emails? | Self and `invite:member` holders | members |
| T1 | Who can a token be minted for? | Yourself or a bot | tokens |
| T5 | Can tokens mint tokens and roles? | Only if they hold the permission; bots do not by default | tokens |
| R1 | Allow per-resource-id permission statements in P1? | No, `*` only | roles |
| A1, A2 | Session lifetimes and magic link rate limits | 15 min access, 30 day refresh, 5 per email per hour | auth |
| A3, I5 | Production email provider (spec says Resend) | Console in dev, SMTP in prod, Resend later | auth, invites. Blocks production only |
| A4 | Production web URL and cookie domain | Not needed until deploy | auth. Blocks deploy only |

## C. Gaps in the plan, not covered by these specs
- `activity-log`, `limits` and `web-shell` P1 module stubs are still bare. The P1 specs define what they need from them (P1-CONVENTIONS sections 6 and 7); fill those stubs next, or fold them into #8 and #13.
- `host-ports` (#17) stays unspecified here; every P1 module depends on its `Db`, `Config`, `RateLimiter`, `EmailSender`, `Clock` ports. Its exact signatures are fixed by the first adapter PR (PORTS.md says so).
- Web foundation (#13) is not specified here; the UI sections assume the shell, i18n and a generated client exist.
- The Durable Objects spike (#18) needs a Cloudflare Free account and a Neon database from the owner. Nothing in P1 server work needs it, except the Workers cache TTL choice (A5).
