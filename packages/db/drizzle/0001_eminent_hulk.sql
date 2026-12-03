CREATE TABLE "core_activity_log" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"tenant_id" uuid NOT NULL,
	"actor_id" uuid,
	"action" text NOT NULL,
	"resource_id" text,
	"metadata" jsonb,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "core_invitations" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"tenant_id" uuid NOT NULL,
	"role_id" uuid NOT NULL,
	"scope_type" text DEFAULT 'tenant' NOT NULL,
	"scope_id" text,
	"email" text,
	"username" text,
	"token_hash" text NOT NULL,
	"expires_at" timestamp with time zone NOT NULL,
	"status" text DEFAULT 'pending' NOT NULL,
	"created_by" uuid,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "core_invitations_status_check" CHECK ("core_invitations"."status" in ('pending', 'accepted', 'revoked', 'expired'))
);
--> statement-breakpoint
CREATE TABLE "core_role_assignments" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"tenant_id" uuid NOT NULL,
	"member_id" uuid,
	"token_id" uuid,
	"role_id" uuid NOT NULL,
	"scope_type" text DEFAULT 'tenant' NOT NULL,
	"scope_id" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "core_role_assignments_member_xor_token" CHECK (("core_role_assignments"."member_id" is null) <> ("core_role_assignments"."token_id" is null))
);
--> statement-breakpoint
CREATE TABLE "core_role_permissions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"role_id" uuid NOT NULL,
	"effect" text DEFAULT 'allow' NOT NULL,
	"resource" text NOT NULL,
	"action" text NOT NULL,
	"resource_id" text DEFAULT '*' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "core_role_permissions_effect_check" CHECK ("core_role_permissions"."effect" in ('allow', 'deny'))
);
--> statement-breakpoint
CREATE TABLE "core_roles" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"tenant_id" uuid,
	"key" text NOT NULL,
	"name" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "core_sessions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"refresh_hash" text NOT NULL,
	"expires_at" timestamp with time zone NOT NULL,
	"revoked_at" timestamp with time zone,
	"revoked_reason" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "core_tenant_members" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"tenant_id" uuid NOT NULL,
	"kind" text NOT NULL,
	"user_id" uuid,
	"name" text NOT NULL,
	"is_owner" boolean DEFAULT false NOT NULL,
	"status" text DEFAULT 'active' NOT NULL,
	"joined_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "core_tenant_members_kind_check" CHECK ("core_tenant_members"."kind" in ('human', 'bot')),
	CONSTRAINT "core_tenant_members_user_check" CHECK ("core_tenant_members"."kind" = 'bot' or "core_tenant_members"."user_id" is not null),
	CONSTRAINT "core_tenant_members_status_check" CHECK ("core_tenant_members"."status" in ('active', 'suspended', 'removed'))
);
--> statement-breakpoint
CREATE TABLE "core_users" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"email" text NOT NULL,
	"username" text NOT NULL,
	"locale" text DEFAULT 'en' NOT NULL,
	"status" text DEFAULT 'active' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "core_users_username_format" CHECK ("core_users"."username" ~ '^[a-z0-9-]{3,32}$'),
	CONSTRAINT "core_users_status_check" CHECK ("core_users"."status" in ('active', 'suspended', 'deleted'))
);
--> statement-breakpoint
CREATE TABLE "hub_tokens" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"tenant_id" uuid NOT NULL,
	"member_id" uuid NOT NULL,
	"hash" text NOT NULL,
	"name" text NOT NULL,
	"expires_at" timestamp with time zone,
	"revoked_at" timestamp with time zone,
	"last_used_at" timestamp with time zone,
	"created_by" uuid,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "hub_projects" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"tenant_id" uuid NOT NULL,
	"name" text NOT NULL,
	"key" text NOT NULL,
	"template" text NOT NULL,
	"goal" text,
	"archived_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "hub_projects_template_check" CHECK ("hub_projects"."template" in ('kanban', 'scrum'))
);
--> statement-breakpoint
ALTER TABLE "core_tenants" ADD COLUMN "created_by" uuid;--> statement-breakpoint
ALTER TABLE "core_activity_log" ADD CONSTRAINT "core_activity_log_tenant_id_core_tenants_id_fk" FOREIGN KEY ("tenant_id") REFERENCES "public"."core_tenants"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "core_invitations" ADD CONSTRAINT "core_invitations_tenant_id_core_tenants_id_fk" FOREIGN KEY ("tenant_id") REFERENCES "public"."core_tenants"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "core_invitations" ADD CONSTRAINT "core_invitations_role_id_core_roles_id_fk" FOREIGN KEY ("role_id") REFERENCES "public"."core_roles"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "core_invitations" ADD CONSTRAINT "core_invitations_created_by_core_tenant_members_id_fk" FOREIGN KEY ("created_by") REFERENCES "public"."core_tenant_members"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "core_role_assignments" ADD CONSTRAINT "core_role_assignments_tenant_id_core_tenants_id_fk" FOREIGN KEY ("tenant_id") REFERENCES "public"."core_tenants"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "core_role_assignments" ADD CONSTRAINT "core_role_assignments_member_id_core_tenant_members_id_fk" FOREIGN KEY ("member_id") REFERENCES "public"."core_tenant_members"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "core_role_assignments" ADD CONSTRAINT "core_role_assignments_role_id_core_roles_id_fk" FOREIGN KEY ("role_id") REFERENCES "public"."core_roles"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "core_role_permissions" ADD CONSTRAINT "core_role_permissions_role_id_core_roles_id_fk" FOREIGN KEY ("role_id") REFERENCES "public"."core_roles"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "core_roles" ADD CONSTRAINT "core_roles_tenant_id_core_tenants_id_fk" FOREIGN KEY ("tenant_id") REFERENCES "public"."core_tenants"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "core_sessions" ADD CONSTRAINT "core_sessions_user_id_core_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."core_users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "core_tenant_members" ADD CONSTRAINT "core_tenant_members_tenant_id_core_tenants_id_fk" FOREIGN KEY ("tenant_id") REFERENCES "public"."core_tenants"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "core_tenant_members" ADD CONSTRAINT "core_tenant_members_user_id_core_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."core_users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "hub_tokens" ADD CONSTRAINT "hub_tokens_tenant_id_core_tenants_id_fk" FOREIGN KEY ("tenant_id") REFERENCES "public"."core_tenants"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "hub_tokens" ADD CONSTRAINT "hub_tokens_member_id_core_tenant_members_id_fk" FOREIGN KEY ("member_id") REFERENCES "public"."core_tenant_members"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "hub_tokens" ADD CONSTRAINT "hub_tokens_created_by_core_tenant_members_id_fk" FOREIGN KEY ("created_by") REFERENCES "public"."core_tenant_members"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "hub_projects" ADD CONSTRAINT "hub_projects_tenant_id_core_tenants_id_fk" FOREIGN KEY ("tenant_id") REFERENCES "public"."core_tenants"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "core_activity_log_tenant_id_idx" ON "core_activity_log" USING btree ("tenant_id");--> statement-breakpoint
CREATE INDEX "core_activity_log_action_idx" ON "core_activity_log" USING btree ("tenant_id","action");--> statement-breakpoint
CREATE INDEX "core_invitations_tenant_id_idx" ON "core_invitations" USING btree ("tenant_id");--> statement-breakpoint
CREATE UNIQUE INDEX "core_invitations_token_hash_key" ON "core_invitations" USING btree ("token_hash");--> statement-breakpoint
CREATE INDEX "core_role_assignments_tenant_id_idx" ON "core_role_assignments" USING btree ("tenant_id");--> statement-breakpoint
CREATE INDEX "core_role_assignments_member_id_idx" ON "core_role_assignments" USING btree ("member_id");--> statement-breakpoint
CREATE INDEX "core_role_assignments_token_id_idx" ON "core_role_assignments" USING btree ("token_id");--> statement-breakpoint
CREATE INDEX "core_role_permissions_role_id_idx" ON "core_role_permissions" USING btree ("role_id");--> statement-breakpoint
CREATE UNIQUE INDEX "core_role_permissions_role_grant_key" ON "core_role_permissions" USING btree ("role_id","effect","resource","action","resource_id");--> statement-breakpoint
CREATE UNIQUE INDEX "core_roles_tenant_key_key" ON "core_roles" USING btree ("tenant_id","key");--> statement-breakpoint
CREATE UNIQUE INDEX "core_roles_system_key_key" ON "core_roles" USING btree ("key") WHERE "core_roles"."tenant_id" is null;--> statement-breakpoint
CREATE INDEX "core_roles_tenant_id_idx" ON "core_roles" USING btree ("tenant_id");--> statement-breakpoint
CREATE UNIQUE INDEX "core_sessions_refresh_hash_key" ON "core_sessions" USING btree ("refresh_hash");--> statement-breakpoint
CREATE INDEX "core_sessions_user_id_idx" ON "core_sessions" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "core_tenant_members_tenant_id_idx" ON "core_tenant_members" USING btree ("tenant_id");--> statement-breakpoint
CREATE INDEX "core_tenant_members_user_id_idx" ON "core_tenant_members" USING btree ("user_id");--> statement-breakpoint
CREATE UNIQUE INDEX "core_users_email_key" ON "core_users" USING btree (lower("email"));--> statement-breakpoint
CREATE UNIQUE INDEX "core_users_username_key" ON "core_users" USING btree (lower("username"));--> statement-breakpoint
CREATE INDEX "hub_tokens_tenant_id_idx" ON "hub_tokens" USING btree ("tenant_id");--> statement-breakpoint
CREATE INDEX "hub_tokens_member_id_idx" ON "hub_tokens" USING btree ("member_id");--> statement-breakpoint
CREATE UNIQUE INDEX "hub_tokens_hash_key" ON "hub_tokens" USING btree ("hash");--> statement-breakpoint
CREATE INDEX "hub_projects_tenant_id_idx" ON "hub_projects" USING btree ("tenant_id");--> statement-breakpoint
CREATE UNIQUE INDEX "hub_projects_tenant_key_key" ON "hub_projects" USING btree ("tenant_id","key");