# Product Scope and Release Boundaries

## In scope

- Workspaces (tenant boundary) and projects with a fixed `kanban` or `scrum` template selected at creation.
- Human and bot members/identities with authenticated attribution.
- Human email magic-link sign-in and sessions; bot/AI `brm_` scoped tokens.
- Roles, allow/deny statements, hierarchical tenant/project/chat-group scopes, escalation protection and token permission capping.
- Invitations by email and username; environment-configured limits behind one `Limits` port.
- Append-only activity/audit history.
- Responsive web app, English and Arabic, RTL-safe.
- P1.5 chat: workspace/project groups, persistent messages, mentions, WebSockets, pinned decisions, source-verifiable bot-written summaries, prompt/proposals, cursors and digest.
- P2 board/card features and basic versioned Markdown content; P2.1 scrum.
- P3 authenticated MCP over Streamable HTTP; P3.1 OAuth 2.1.
- P4 nested project pages, backlinks and full editor.

## Explicitly out of scope for current direction

- Mobile app/scaffold in v1/v2.0.
- Billing, paid plans, subscriptions, public signup and marketing site.
- File uploads, voice, message threads and bridges to WhatsApp/Telegram/Slack.
- Webhooks/push delivery to bots; realtime chat uses WebSockets and catch-up uses cursors/digest.
- Real-time collaborative editing/CRDT.
- Notion databases, embeds, synced blocks, custom fields and workflow automation.
- Card comments; discussions happen in chat groups.
- Multiple card assignees, epics, dependency engine or broad reporting/workflow engine.
- Hub-hosted LLM inference or automatic LLM summarization. A bot with permission writes summaries; Hub validates/stores them.
- MCP OAuth before P3.1; P3 starts with scoped bearer tokens.

## Release rules

Architecture may provide seams for future features but must not implement future product behaviour early. No phase is complete because code compiles alone: acceptance, security/isolation, docs and UI checks are part of the gate. The approved order is P1 → P1.5 chat with summaries → P2 Kanban → P2.1 Scrum → P3 MCP → P3.1 OAuth → P4 Pages.
