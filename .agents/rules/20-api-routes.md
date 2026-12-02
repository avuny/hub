# Rule: API routes

- Base path `/api/v1`. One endpoint, one file or one `openapi()` call, composed by the module's `createXRoutes(deps)`.
- `operationId` is camelCase and unique. It becomes the web client hook name. Never rename it casually.
- Auth: session JWT (humans) or `brm_` token (bots, AI chats) behind one `authenticate` middleware (spec 4.1). Attribution always comes from the authenticated identity, never from a request field.
- Every route declares its permission key and checks it in the service (permission, then limits, then business rules).
- Responses use literal status keys in `responses` so the client types are exact. Errors: `{ error, message }`.
- Status codes in use: 401 bad or missing credentials, 403 permission missing, 404 not found or other tenant, 409 conflict and `limit_reached`, 422 business rule, 429 rate limited.
- Rate limits are simple (spec section 11): per token and per identity.
- Never echo internal errors. Log details with the logger (redaction on).
