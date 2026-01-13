DO $$ BEGIN
 CREATE TYPE "contact_types" AS ENUM('INDIVIDUAL', 'ORGANIZATION');
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "contacts" (
	"id" varchar(32) PRIMARY KEY DEFAULT next_id('cont'::VARCHAR) NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"type" "contact_types" NOT NULL,
	"email" varchar(256) NOT NULL,
	"organization_id" varchar(32) NOT NULL,
	"first_name" varchar(256) NOT NULL,
	"last_name" varchar(256) NOT NULL,
	"org_name" varchar(256),
	"org_address" varchar(512),
	CONSTRAINT "contacts_organization_id_email_unique" UNIQUE("organization_id","email")
);
--> statement-breakpoint
ALTER TABLE "wallets" ADD COLUMN IF NOT EXISTS "contact_id" varchar(32);--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "wallets" ADD CONSTRAINT "wallets_contact_id_contacts_id_fk" FOREIGN KEY ("contact_id") REFERENCES "contacts"("id") ON DELETE no action ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "contacts" ADD CONSTRAINT "contacts_organization_id_organizations_id_fk" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE no action ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
-- Custom constraints to ensure individual type does not have an org name & address, and org type does.
DO $$
BEGIN
    -- Add constraint for INDIVIDUAL type
    ALTER TABLE contacts
    ADD CONSTRAINT check_individual_organization_type
    CHECK (
        type = 'INDIVIDUAL' AND (org_name IS NULL AND org_address IS NULL)
        OR type = 'ORGANIZATION' AND (org_name IS NOT NULL AND org_address IS NOT NULL)
        );

    EXCEPTION WHEN duplicate_object THEN
        -- Ignore the duplicate object error
        NULL;
END $$;