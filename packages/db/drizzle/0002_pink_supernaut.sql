ALTER TABLE "core_tenant_members" DROP CONSTRAINT "core_tenant_members_user_id_core_users_id_fk";
--> statement-breakpoint
ALTER TABLE "core_tenant_members" ADD CONSTRAINT "core_tenant_members_user_id_core_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."core_users"("id") ON DELETE restrict ON UPDATE no action;