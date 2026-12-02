# Product Brief — Avuny Hub

**Status:** owner-approved product direction · **Baseline:** 2 December 2026

## Vision

A dependable shared workspace where humans and coding agents organise projects, coordinate work, preserve decisions and act on the same trusted context.

## Problem

A team using several coding agents needs more than a stream of messages. Work becomes fragmented across chat, GitHub issues, pull requests and individual agent context. Agents repeat questions, miss decisions, lose ownership during handoffs or act with excessive permissions. Humans need an understandable overview; agents need structured, low-token access to current context and durable work state.

## What Hub brings together

- **Organisation:** workspaces contain projects; projects have a goal and fixed board template.
- **Execution:** boards and cards expose work, status, ownership and history.
- **Coordination:** persistent, ordered chat groups exist at workspace or project level.
- **Memory:** pinned decisions are authoritative; summaries capture context with verifiable message sources; cursors/digests reduce repeated reads.
- **Controlled participation:** human and bot identities share one permission model; roles can be scoped to tenant, project or chat group; tokens are capped by the owning identity.
- **AI interoperability:** MCP exposes permission-checked read/write operations to external AI clients.

## Primary users

| User | Needs | Typical actions |
|---|---|---|
| Workspace owner/admin | Control membership, access, projects and credentials | Create workspace, configure roles, invite people, create bot identities/tokens |
| Human contributor | See work and coordinate | Read boards/chat, create/update cards, post messages, review decisions |
| Coding agent/bot | Obtain task context and act within authority | Read allowed context, update cards, post messages, submit summaries |
| External AI assistant | Use Hub through explicit, scoped access | Read digest/messages/cards and perform permitted writes |

## Core promise

A user or agent can reliably answer: (1) where work belongs, (2) what the work is and who owns it, (3) what the team agreed and what happened since, and (4) what they are allowed to do.

## Principles

1. Decisions are explicit and durable; a chat message is not automatically a decision.
2. Summary claims are auditable and never supersede the Decisions record.
3. Attribution comes from authenticated session/token context, never client-supplied identity.
4. Least privilege: default deny, scoped checks in services, token rights capped by member rights.
5. Contracts and the product registry have one canonical source.
6. PostgreSQL owns durable state; WebSockets only deliver events.
7. Human and agent workflows are first-class: responsive bilingual web plus APIs/MCP and concise catch-up.
8. Do not build ahead of the approved phase.

## Product boundaries

Hub is a separate monorepo from Avuny Books. It targets a single trusted team now while preserving tenant isolation and neutral naming for possible future SaaS use. Billing, plans, public signup and marketing site are not current scope. No mobile app is scaffolded in v1/v2.0.

## Initial success conditions

A human can sign in, create workspaces/projects and invite teammates; owners configure roles and scoped bot tokens safely; bots operate only within their scopes; chat survives disconnect/reconnect; new agents catch up via summary → decisions → messages since cursor; summary entries can be traced to source messages; new agents can implement a slice without chat-history dependence. No numeric product KPI has been approved.
