DO $$ BEGIN
 CREATE TYPE "userStatus" AS ENUM('ACTIVE', 'DEACTIVATED');
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
ALTER TABLE "users_to_organizations" ADD COLUMN "status" "userStatus";
UPDATE "users_to_organizations" SET status = 'ACTIVE';
ALTER TABLE "users_to_organizations" ALTER COLUMN status SET NOT NULL;