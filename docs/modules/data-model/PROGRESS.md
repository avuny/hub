# Data model: progress

- 2026-12-03 (Bot-008): schema for `core_users`, `core_sessions`, `core_tenants`
  (+ `created_by`), `core_tenant_members`, `core_roles`, `core_role_permissions`,
  `core_role_assignments`, `core_invitations`, `core_activity_log`, `hub_tokens`,
  `hub_projects`; migration generated; idempotent registry-driven seed with dry-run /
  `--apply`; test helpers `createTestTenant` / `createTestMember`; unit + integration
  tests; ADR 0006. PR to dev, closes #6.
