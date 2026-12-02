# Module Catalog and Status

**Source baseline:** `docs/features/REGISTRY.md` on `dev`, reviewed 2 December 2026. Source rows mark these modules `proposed`; this does not prove current code is unimplemented. Verify code/GitHub before claiming status.

| Module | Phase | Issue(s) | Responsibility |
|---|---|---|---|
| host-ports | P1 | #17, spike #18 | Host ports, Node/Workers entrypoints/adapters |
| workspaces | P1 | #9 | Tenant/workspace lifecycle |
| projects | P1 | #9 | Project CRUD, template, goal/key |
| members-identities | P1 | #6, #10 | Human/bot member model |
| roles | P1 | #10 | System/custom roles and statements |
| role-assignments | P1 | #8, #10 | Tenant/project/chat-group assignment |
| tokens | P1 | #11 | `brm_` token lifecycle |
| invites | P1 | #12 | Email/username invite lifecycle |
| auth | P1 | #7, #8 | Magic-link session and unified auth |
| activity-log | P1 | #8, #9 | Actor/action records |
| limits | P1 | #9 | Env quota checks via Limits port |
| web-shell | P1 | #13–#15 | UI shell and P1 screens |
| chat-groups | P1.5 | #19, #20 | Workspace/project group lifecycle |
| chat | P1.5 | #19–#21, #25 | Messages, mentions, read scopes, WebSockets/UI |
| decisions | P1.5 | #19, #22 | Pinned append-only decisions |
| summaries | P1.5 | #19, #23 | Versioned source-backed summaries |
| cursors-digest | P1.5 | #19, #24 | Cursors and catch-up digest |
| boards | P2 | TBD | Kanban columns/configuration |
| cards | P2 | TBD | Cards, assignment, status, documents |
| scrum | P2.1 | TBD | Sprints and points |
| mcp | P3/P3.1 | TBD | MCP tools, bearer then OAuth |
| pages | P4 | TBD | Nested pages, backlinks, editor |

Each module folder has a brief. Current executable task is defined by its GitHub issue and owner assignment; phase planning is in `02-delivery/IMPLEMENTATION_SLICES.md`.
