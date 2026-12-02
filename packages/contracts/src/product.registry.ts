/**
 * THE registry of Hub: the only product-specific input core-shaped code reads.
 * Permissions, activity events, sidebar, system roles, scopes and limits are derived from it.
 * Rules: .agents/rules/10-contracts.md and docs/decisions/0003-registry.md.
 * - Shipped event names are never renamed or removed (events.lock.json guards this in CI).
 * - Removing or renaming an action removes its grants from every role at the next seed.
 * - Keep all text in en and ar.
 */
import { defineProduct } from "./core/index.js"

const L = (en: string, ar: string) => ({ en, ar })
const crud = (events: string) => ({
  read: { permission: true as const },
  create: { permission: true as const, event: `${events}.created` },
  update: { permission: true as const, event: `${events}.updated` },
  delete: { permission: true as const, event: `${events}.deleted` },
})

export default defineProduct({
  contractVersion: 1,
  product: { key: "hub", name: L("Hub", "هب") },
  locales: { supported: ["en", "ar"], default: "en" },
  tenant: {
    key: "workspace",
    urlSegment: "workspace",
    labels: { singular: L("Workspace", "مساحة عمل"), plural: L("Workspaces", "مساحات العمل") },
    scopes: [
      { type: "project", parent: "tenant", labels: { singular: L("Project", "مشروع"), plural: L("Projects", "المشاريع") } },
      { type: "chat_group", parent: "project", labels: { singular: L("Chat group", "مجموعة محادثة"), plural: L("Chat groups", "مجموعات المحادثة") } },
    ],
  },
  sidebarGroups: {
    work: { label: L("Work", "العمل"), icon: "layout-dashboard", order: 10 },
    people: { label: L("People and access", "الأشخاص والصلاحيات"), icon: "users", order: 20 },
    admin: { label: L("Admin", "الإدارة"), icon: "shield", order: 30 },
  },
  modules: {
    // ---- core-owned modules (names are reserved; see core plan section 5) ----
    tenant: {
      label: L("Workspace", "مساحة العمل"),
      actions: {
        read: { permission: true },
        update: { permission: true, event: "workspace.updated" },
        delete: { permission: true, event: "workspace.deleted" },
        create: { event: "workspace.created" },
      },
    },
    member: {
      label: L("Members", "الأعضاء"),
      actions: {
        read: { permission: true },
        invite: { permission: true, event: "member.invited" },
        delete: { permission: true, event: "member.removed" },
      },
      sidebar: { group: "people", label: L("Members", "الأعضاء"), icon: "users", path: "/members" },
    },
    role: {
      label: L("Roles", "الأدوار"),
      scopable: ["project", "chat_group"],
      actions: {
        ...crud("role"),
        assign: { permission: true, event: "role.assigned" },
        unassign: { event: "role.unassigned" },
      },
      sidebar: { group: "people", label: L("Roles", "الأدوار"), icon: "key-round", path: "/roles" },
    },
    token: {
      label: L("Tokens", "الرموز"),
      actions: {
        create: { permission: true, event: "token.created" },
        manage: { permission: true, event: "token.revoked" },
        rotate: { event: "token.rotated" },
      },
      sidebar: { group: "people", label: L("Tokens", "الرموز"), icon: "terminal", path: "/tokens" },
    },
    invite: {
      label: L("Invites", "الدعوات"),
      actions: {
        sent: { event: "invite.sent" },
        accepted: { event: "invite.accepted" },
        revoked: { event: "invite.revoked" },
      },
    },
    activity_log: {
      label: L("Activity log", "سجل النشاط"),
      actions: { read: { permission: true } },
      sidebar: { group: "admin", label: L("Activity", "النشاط"), icon: "history", path: "/activity" },
    },
    // ---- hub modules ----
    project: {
      label: L("Projects", "المشاريع"),
      scopable: ["project"],
      actions: {
        read: { permission: true },
        create: { permission: true, event: "project.created" },
        update: { permission: true, event: "project.updated" },
        archive: { permission: true, event: "project.archived" },
      },
      sidebar: { group: "work", label: L("Projects", "المشاريع"), icon: "folder-kanban", path: "/projects" },
    },
    board: {
      label: L("Board", "اللوحة"),
      actions: { configure: { permission: true, event: "board.configured" } },
    },
    card: {
      label: L("Cards", "البطاقات"),
      actions: {
        read: { permission: true },
        create: { permission: true, event: "card.created" },
        update: { permission: true, event: "card.updated" },
        move: { permission: true, event: "card.moved" },
        assign: { permission: true, event: "card.assigned" },
        work: { permission: true },
        delete: { permission: true, event: "card.archived" },
      },
    },
    page: { label: L("Pages", "الصفحات"), actions: crud("page") },
    chat_group: {
      label: L("Chat groups", "مجموعات المحادثة"),
      scopable: ["chat_group"],
      actions: {
        create: { permission: true, event: "chat_group.created" },
        update: { permission: true, event: "chat_group.updated" },
      },
    },
    chat: {
      label: L("Chat", "المحادثة"),
      actions: {
        read: { permission: true },
        read_history: { permission: true },
        post: { permission: true, event: "chat.posted" },
      },
    },
    decision: { label: L("Decisions", "القرارات"), actions: { write: { permission: true, event: "decision.written" } } },
    summary: {
      label: L("Summaries", "الملخصات"),
      actions: {
        write: { permission: true, event: "summary.written" },
        configure: { permission: true, event: "summary.configured" },
        propose: { permission: true, event: "summary.proposed" },
      },
    },
  },
  // `create:workspace` is not a role permission: any signed-in user may create one, up to the limit.
  systemRoles: [
    { key: "administrator", name: L("Administrator", "مدير"), grants: ["*:*"] },
    {
      key: "member",
      name: L("Member", "عضو"),
      grants: [
        "read:tenant", "read:member", "read:role", "read:project", "create:project", "update:project",
        "read:card", "create:card", "update:card", "move:card", "assign:card",
        "read:page", "create:page", "update:page", "read:chat", "read_history:chat", "post:chat",
        "write:decision", "propose:summary",
      ],
    },
    {
      key: "viewer",
      name: L("Viewer", "مشاهد"),
      grants: ["read:tenant", "read:member", "read:project", "read:card", "read:page", "read:chat"],
    },
    {
      key: "bot",
      name: L("Bot", "روبوت"),
      grants: ["read:chat", "read_history:chat", "post:chat", "propose:summary", "read:card", "work:card", "read:page"],
    },
  ],
  limits: {
    workspaces_per_user: { type: "int", default: 3, env: "HUB_MAX_WORKSPACES_PER_USER" },
    projects_per_workspace: { type: "int", default: 10, env: "HUB_MAX_PROJECTS_PER_WORKSPACE" },
    chat_groups_per_project: { type: "int", default: 10, env: "HUB_MAX_CHAT_GROUPS_PER_PROJECT" },
    workspace_chat_groups: { type: "int", default: 10, env: "HUB_MAX_WORKSPACE_CHAT_GROUPS" },
    members_per_workspace: { type: "int", default: 50, env: "HUB_MAX_MEMBERS_PER_WORKSPACE" },
    tokens_per_identity: { type: "int", default: 10, env: "HUB_MAX_TOKENS_PER_IDENTITY" },
    cards_per_project: { type: "int", default: 5000, env: "HUB_MAX_CARDS_PER_PROJECT" },
    pages_per_project: { type: "int", default: 500, env: "HUB_MAX_PAGES_PER_PROJECT" },
    message_chars: { type: "int", default: 20000, env: "HUB_MAX_MESSAGE_CHARS" },
    digest_preview_chars: { type: "int", default: 1500, env: "HUB_DIGEST_PREVIEW_CHARS" },
  },
})
