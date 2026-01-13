DO $$ BEGIN
 CREATE TYPE "safeState" AS ENUM('ACTIVE', 'HIDDEN');
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
ALTER TABLE "safes" ADD COLUMN "state" "safeState" DEFAULT 'ACTIVE';

--> statement-breakpoint
UPDATE "safes" SET "state" = 'ACTIVE' WHERE "state" IS NULL;

--> statement-breakpoint
ALTER TABLE "safes" ALTER COLUMN "state" SET NOT NULL;