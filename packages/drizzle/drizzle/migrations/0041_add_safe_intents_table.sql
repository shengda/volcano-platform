DO $$ BEGIN
 CREATE TYPE "intent_status" AS ENUM('PROPOSED', 'ACTIVE', 'COMPLETE', 'CANCELLED');
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "safe_intent" (
	"id" varchar(32) PRIMARY KEY DEFAULT next_id('sin'::VARCHAR) NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"nonce" varchar(42) NOT NULL,
	"deadline" integer NOT NULL,
	"safe_id" varchar(32) NOT NULL,
	"created_by" varchar(32) NOT NULL,
	"safe_action_hash" varchar(66) NOT NULL,
	"safe_action_json" json NOT NULL,
	"status" "intent_status" NOT NULL,
	CONSTRAINT "safe_intent_safe_action_hash_unique" UNIQUE("safe_action_hash")
);
--> statement-breakpoint
ALTER TABLE "signatures" ADD COLUMN "safe_intent_id" varchar(32);--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "signatures" ADD CONSTRAINT "signatures_safe_intent_id_safe_intent_id_fk" FOREIGN KEY ("safe_intent_id") REFERENCES "safe_intent"("id") ON DELETE no action ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "safe_intent" ADD CONSTRAINT "safe_intent_safe_id_safes_id_fk" FOREIGN KEY ("safe_id") REFERENCES "safes"("id") ON DELETE no action ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "safe_intent" ADD CONSTRAINT "safe_intent_created_by_users_id_fk" FOREIGN KEY ("created_by") REFERENCES "users"("id") ON DELETE no action ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
