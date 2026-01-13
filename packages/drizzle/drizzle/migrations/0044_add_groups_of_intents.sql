CREATE TABLE IF NOT EXISTS "safe_intent_group" (
	"id" varchar(32) PRIMARY KEY DEFAULT next_id('sgr'::VARCHAR) NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"safe_id" varchar(32) NOT NULL,
	"name" varchar(255)
);
--> statement-breakpoint
ALTER TABLE "safe_intent" ADD COLUMN "name" varchar(255);--> statement-breakpoint
ALTER TABLE "safe_intent" ADD COLUMN "group_id" varchar(32);--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "safe_intent" ADD CONSTRAINT "safe_intent_group_id_safe_intent_group_id_fk" FOREIGN KEY ("group_id") REFERENCES "safe_intent_group"("id") ON DELETE no action ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "safe_intent_group" ADD CONSTRAINT "safe_intent_group_safe_id_safes_id_fk" FOREIGN KEY ("safe_id") REFERENCES "safes"("id") ON DELETE no action ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
