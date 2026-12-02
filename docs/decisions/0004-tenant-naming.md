# 0004 Tenant naming

Status: accepted. Core plan open question 1 (recommended: tenant in code, labels per product), approved by the owner on 2 Dec 2026 together with section 12.

In code, permission keys, `core_*` tables and routes shared with core, the concept is `tenant`. Hub's registry sets the visible word (`workspace`) and the URL segment (`/workspace/...` in the web app, `/workspaces/...` in the API). Spec text that says `workspaceId`, `read:workspace` means `tenantId`, `read:tenant`. Table `core_tenants` is the Workspace table of the spec.
