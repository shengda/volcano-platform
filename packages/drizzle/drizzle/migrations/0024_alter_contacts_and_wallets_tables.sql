DO $$ BEGIN
 CREATE TYPE "entity_types" AS ENUM('INDIVIDUAL', 'ORGANIZATION');
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
ALTER TYPE "contact_types" ADD VALUE 'INTERNAL';--> statement-breakpoint
ALTER TYPE "contact_types" ADD VALUE 'EXTERNAL';--> statement-breakpoint
ALTER TABLE "wallets" DROP CONSTRAINT "wallets_user_id_users_id_fk";
--> statement-breakpoint
ALTER TABLE "wallets" ALTER COLUMN "contact_id" SET NOT NULL;--> statement-breakpoint
ALTER TABLE "contacts" ADD COLUMN "user_id" varchar(32);--> statement-breakpoint
ALTER TABLE "contacts" ADD COLUMN "entity_type" "entity_types" NOT NULL;--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "contacts" ADD CONSTRAINT "contacts_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE no action ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
ALTER TABLE "wallets" DROP COLUMN IF EXISTS "type";--> statement-breakpoint
ALTER TABLE "wallets" DROP COLUMN IF EXISTS "user_id";
--> Drop old constraints
ALTER TABLE "contacts" DROP CONSTRAINT "check_individual_organization_type";
--> Custom constraints to ensure individual entity does not have an org name & address, and org type does.
DO $$
BEGIN
    -- Add constraint for INDIVIDUAL type
    ALTER TABLE contacts
    ADD CONSTRAINT check_individual_organization_entity_type
    CHECK (
        entity_type = 'INDIVIDUAL' AND (org_name IS NULL AND org_address IS NULL)
        OR entity_type = 'ORGANIZATION' AND (org_name IS NOT NULL AND org_address IS NOT NULL)
        );

    EXCEPTION WHEN duplicate_object THEN
        -- Ignore the duplicate object error
        NULL;
END $$;