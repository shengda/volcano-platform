DO $$ BEGIN
 CREATE TYPE "roles" AS ENUM('ADMIN', 'MANAGER', 'USER');
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
ALTER TABLE "users_to_organizations" ADD COLUMN "role" "roles" NOT NULL;