# Decisions since spec v2.0

`HUB-SPEC.md` is the v2.0 text, unchanged. This file lists what the owner (Khaled) decided in chat after v2.0 was written, and what is still open. Where this file or an ADR (`docs/decisions/`) differs from the spec, this file and the ADR win. Dates are 2 Dec 2026, Cairo time. Each decision traces to his own message in the owner chat.

## A. Decisions and where they apply

| # | Decision | When | Effect on the spec |
|---|---|---|---|
| D1 | Build order: workspaces and projects, then kanban, then chat. Roles, permissions and tokens are mandatory from the start. | 11:02 | Already the P1 to P4 order in v2.0 §13. Replaces the earlier "chat first" phasing. |
| D2 | Reuse authentication, roles, permissions and similar parts from avuny/books. | 11:02 to 11:03 | Matches §3F. Method (copy and adapt) is recorded in ADR 0005. |
| D3 | Repo is `avuny/hub`; no mobile app in v1. | 9:19 to 1:34 | Placeholder name in the spec is now final for now (rename later is possible). |
| D4 | Shared core is a real goal: `avuny/core` is extracted after Hub P1, not built first. Hub is scaffolded core-shaped (registry file, `core_*` tables, no hub imports in core folders). | 11:45 to 1:21 | New. Core plan: `docs/core/CORE-EXTRACTION-PLAN.md` (v1.1). |
| D5 | Core plan §11 questions 1 to 6: Khaled agreed to all defaults ("I agree with all ur default answers", 1:21 pm). Defaults are the plan's recommended answers: tenant in code with labels per product, private GitHub Packages, `core_` prefix, one owner bot for core, and so on. The exact text of each is also in the Fleet Sync issue (#4) decisions log. | 13:21 | New. Drives ADR 0003 and 0004. |
| D6 | Core plan §12 questions 7 to 9 ("Defaults", 2:13 pm): admin ships as a deployable app; tenant URLs keep each product's word (`/workspace` in Hub); billing UI comes after core plans (phase 5). | 14:13 | New. Shared admin app and UI shell, sidebar and tenant switcher driven by the registry. |
| D7 | The assistant scaffolds the repo; two other new bots build the P1 lanes (server and web). | 14:14 | Issues #6 to #15, tracks `server` and `web`. Bot numbers not yet given. |

## B. Where the repo differs from the spec text (consequence of the above)

1. `workspaceId` in the spec is `tenant_id` in columns and code; `read:workspace` is `read:tenant`. API paths and UI say workspace (ADR 0004, D5).
2. Core-shaped tables are `core_*`, Hub tables `hub_*` (core plan §6).
3. Identity and member are one table row (ADR 0006, to be written by the #6 bot).
4. Runtime and driver: Node and postgres.js in the scaffold (ADR 0002, proposed). Spec §8.1 and Q9 (hosting) are not decided.

## C. Spec §15 open questions: status

Khaled has not answered these in the chat history reviewed. The v2.0 assumption stands as the working default and bots do not block on it. Ask through Fleet Sync (#4).

| Q | Topic | Status |
|---|---|---|
| Q1 | Thin chat slice after P1 | open (D1 keeps his order; no slice decided) |
| Q2 | Chat groups at workspace level | open, assumed both |
| Q3 | Scrum as P2.1 | open, assumed yes |
| Q4 | One assignee per card, bots assignable | open, assumed |
| Q5 | Bot default reads full history | open (Khaled said bots should read all, 2 Dec 9:12; kept as default) |
| Q6 | Who writes summaries | open, assumed a bot |
| Q7 | Default limit numbers and scope | open |
| Q8 | Human sign-in method | open, assumed books email and password plus OTP |
| Q9 | Hosting | open |
| Q10 | Copy and adapt vs shared package | effectively answered by D2 and D4: copy and adapt now, extract to core later |
| Q11 | Repo name; which bot builds P1 | answered by D3 and D7 (bot numbers pending) |
| Q12 | Usernames global or per workspace | open |
| Q13 | Card comments vs chat only | open, assumed chat only |
| Q14 | Template changeable after creation | open, assumed fixed |

## D. Other standing decisions

- Bot names are numbers only (`Avuny-Bot-00x`).
- Merge on green CI only, no self-merge; `dev` to `main` is Khaled's call.
- Docs live in the repo and stay token-efficient so a new agent understands the repo cold.
