# Module registry

One row per module. Update the row in the same commit that changes status. Statuses: proposed, planned, in-progress, done, deprecated. Docs-only stubs are `proposed`.

| Module | Phase | Status | Issue | Spec | Progress | Tests | Notes |
|---|---|---|---|---|---|---|---|
| data-model | P1 | in-progress | #6 | [SPEC](../modules/data-model/SPEC.md) | [PROGRESS](../modules/data-model/PROGRESS.md) | [TEST-PLAN](../modules/data-model/SPEC.md#9-acceptance-criteria) | hub spec 3B, 3C, 4.1, 10, 11; identity and access tables, system-role seed |
| host-ports | P1 | proposed | #17, spike #18 | [SPEC](../modules/host-ports/SPEC.md) | [PROGRESS](../modules/host-ports/PROGRESS.md) | [TEST-PLAN](../modules/host-ports/TEST-PLAN.md) | owner decision D9; ports and Workers and Node adapters |
| workspaces | P1 | proposed | #9 | [SPEC](../modules/workspaces/SPEC.md) | [PROGRESS](../modules/workspaces/PROGRESS.md) | [TEST-PLAN](../modules/workspaces/TEST-PLAN.md) | hub spec 3B, 3C, 5.1; keys: tenant |
| projects | P1 | proposed | #9 | [SPEC](../modules/projects/SPEC.md) | [PROGRESS](../modules/projects/PROGRESS.md) | [TEST-PLAN](../modules/projects/TEST-PLAN.md) | hub spec 3C, 5.1; keys: project |
| members-identities | P1 | proposed | #6, #10 | [SPEC](../modules/members-identities/SPEC.md) | [PROGRESS](../modules/members-identities/PROGRESS.md) | [TEST-PLAN](../modules/members-identities/TEST-PLAN.md) | hub spec 3.1, 4.1; keys: member |
| roles | P1 | proposed | #10 | [SPEC](../modules/roles/SPEC.md) | [PROGRESS](../modules/roles/PROGRESS.md) | [TEST-PLAN](../modules/roles/TEST-PLAN.md) | hub spec 4.1, 4.2, 4.3; keys: role |
| role-assignments | P1 | proposed | #10 | [SPEC](../modules/role-assignments/SPEC.md) | [PROGRESS](../modules/role-assignments/PROGRESS.md) | [TEST-PLAN](../modules/role-assignments/TEST-PLAN.md) | hub spec 4.1, 4.3; keys: role, member |
| tokens | P1 | proposed | #11 | [SPEC](../modules/tokens/SPEC.md) | [PROGRESS](../modules/tokens/PROGRESS.md) | [TEST-PLAN](../modules/tokens/TEST-PLAN.md) | hub spec 4.3, 8.2; keys: token |
| invites | P1 | proposed | #12 | [SPEC](../modules/invites/SPEC.md) | [PROGRESS](../modules/invites/PROGRESS.md) | [TEST-PLAN](../modules/invites/TEST-PLAN.md) | hub spec 4.4; keys: invite |
| auth | P1 | proposed | #7, #8 | [SPEC](../modules/auth/SPEC.md) | [PROGRESS](../modules/auth/PROGRESS.md) | [TEST-PLAN](../modules/auth/TEST-PLAN.md) | hub spec 4, 3F; keys: (none; core auth) |
| activity-log | P1 | proposed | #8, #9 | [SPEC](../modules/activity-log/SPEC.md) | [PROGRESS](../modules/activity-log/PROGRESS.md) | [TEST-PLAN](../modules/activity-log/TEST-PLAN.md) | hub spec 4.3, 11; keys: activity_log |
| limits | P1 | proposed | #9 | [SPEC](../modules/limits/SPEC.md) | [PROGRESS](../modules/limits/PROGRESS.md) | [TEST-PLAN](../modules/limits/TEST-PLAN.md) | hub spec 3C; keys: (registry limits) |
| web-shell | P1 | proposed | #13, #14, #15 | [SPEC](../modules/web-shell/SPEC.md) | [PROGRESS](../modules/web-shell/PROGRESS.md) | [TEST-PLAN](../modules/web-shell/TEST-PLAN.md) | hub spec 9; keys: (sidebar from registry) |
| boards | P2 | proposed | none yet | [SPEC](../modules/boards/SPEC.md) | [PROGRESS](../modules/boards/PROGRESS.md) | [TEST-PLAN](../modules/boards/TEST-PLAN.md) | hub spec 3D, 5.2; keys: board |
| cards | P2 | proposed | none yet | [SPEC](../modules/cards/SPEC.md) | [PROGRESS](../modules/cards/PROGRESS.md) | [TEST-PLAN](../modules/cards/TEST-PLAN.md) | hub spec 3D, 3E, 5.2; keys: card |
| scrum | P2 | proposed | none yet | [SPEC](../modules/scrum/SPEC.md) | [PROGRESS](../modules/scrum/PROGRESS.md) | [TEST-PLAN](../modules/scrum/TEST-PLAN.md) | hub spec 3D; keys: board, card |
| chat-groups | P1.5 | proposed | #19, #20 | [SPEC](../modules/chat-groups/SPEC.md) | [PROGRESS](../modules/chat-groups/PROGRESS.md) | [TEST-PLAN](../modules/chat-groups/TEST-PLAN.md) | hub spec 3.2, 3C, 5.4; keys: chat_group |
| chat | P1.5 | proposed | #19, #20, #21, #25 | [SPEC](../modules/chat/SPEC.md) | [PROGRESS](../modules/chat/PROGRESS.md) | [TEST-PLAN](../modules/chat/TEST-PLAN.md) | hub spec 3.3, 5.4; keys: chat |
| decisions | P1.5 | proposed | #19, #22 | [SPEC](../modules/decisions/SPEC.md) | [PROGRESS](../modules/decisions/PROGRESS.md) | [TEST-PLAN](../modules/decisions/TEST-PLAN.md) | hub spec 6; keys: decision |
| summaries | P1.5 | proposed | #19, #23 | [SPEC](../modules/summaries/SPEC.md) | [PROGRESS](../modules/summaries/PROGRESS.md) | [TEST-PLAN](../modules/summaries/TEST-PLAN.md) | hub spec 6A; keys: summary |
| cursors-digest | P1.5 | proposed | #24 | [SPEC](../modules/cursors-digest/SPEC.md) | [PROGRESS](../modules/cursors-digest/PROGRESS.md) | [TEST-PLAN](../modules/cursors-digest/TEST-PLAN.md) | hub spec 7; keys: (chat) |
| mcp | P3 | proposed | none yet | [SPEC](../modules/mcp/SPEC.md) | [PROGRESS](../modules/mcp/PROGRESS.md) | [TEST-PLAN](../modules/mcp/TEST-PLAN.md) | hub spec 8; keys: (token, chat) |
| pages | P4 | proposed | none yet | [SPEC](../modules/pages/SPEC.md) | [PROGRESS](../modules/pages/PROGRESS.md) | [TEST-PLAN](../modules/pages/TEST-PLAN.md) | hub spec 3E, 5.3; keys: page |
