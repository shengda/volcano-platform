CREATE TABLE IF NOT EXISTS "safes" (
	"id" varchar(32) PRIMARY KEY DEFAULT next_id('saf'::VARCHAR) NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"organization_id" varchar(32) NOT NULL,
	"name" varchar(256) NOT NULL,
	"address" varchar(42) NOT NULL
);
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "safes" ADD CONSTRAINT "safes_organization_id_organizations_id_fk" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE no action ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
