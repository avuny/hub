# Product Glossary

| Term | Meaning | Implementation note |
|---|---|---|
| Workspace | User-facing tenant container | Code/permission/database use `tenant` / `tenant_id`; see ADR 0004. |
| Tenant | Security/data-isolation boundary | A workspace in Hub. |
| Project | Work container inside a workspace | Fixed template, goal and project key. |
| Member | Tenant-scoped participant record | One row for human or bot. |
| Identity | Principal used for attribution/authorization | Owner decision in issue #6 merges member and identity into one row. |
| User | Human account able to sign in | A user may have member rows in workspaces. |
| Bot | Non-human member identity | Uses scoped tokens; no admin permissions by default. |
| Role | Named set of permission statements | System roles read-only; custom roles tenant-owned. |
| Permission | Allow/deny rule for action/resource/resource ID | Deny wins; no match denies. |
| Scope | Role assignment boundary | `tenant`, `project`, `chat_group`; parent applies to descendants as specified. |
| Token | `brm_` bearer credential | Hash stored, secret shown once, own assignments capped by member permissions. |
| Room/chat group | Persistent conversation space | API/table/tool names use `room`; UI says chat group. Workspace or project level. |
| Decision | Explicit record of agreed outcome | Authoritative; append/supersede, never delete. |
| Summary | Versioned source-backed context digest | Not authoritative over Decisions; written by bot, validated by Hub. |
| Cursor | Last consumed message for member/token | Monotonic; used for catch-up/digest. |
| MCP | Model Context Protocol | P3 interface over Streamable HTTP; same permissions as REST. |
| Core-shaped | Code isolated for future `avuny/core` extraction | Must not import Hub product modules/registry values. |
| Port / adapter | Host-independent interface / concrete host implementation | Platform APIs only in adapters and entrypoints. |
