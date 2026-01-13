CREATE TABLE IF NOT EXISTS "start_automation_transactions" (
	"id" varchar(32) PRIMARY KEY DEFAULT next_id('atx'::VARCHAR) NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"safe_id" varchar(32) NOT NULL,
	"to" varchar(42) NOT NULL,
	"value" varchar NOT NULL,
	"data" varchar NOT NULL,
	"operation" integer NOT NULL,
	"created_by" varchar(32) NOT NULL,
	"safe_tx_hash" varchar(66) NOT NULL,
	"nonce" integer NOT NULL,
	"automation_nonce" integer NOT NULL,
	"automation_hash" varchar(66) NOT NULL,
	CONSTRAINT "start_automation_transactions_safe_tx_hash_unique" UNIQUE("safe_tx_hash"),
	CONSTRAINT "start_automation_transactions_automation_hash_unique" UNIQUE("automation_hash")
);
--> statement-breakpoint
ALTER TABLE "signatures" ADD COLUMN "start_automation_transaction_id" varchar(32);--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "signatures" ADD CONSTRAINT "signatures_start_automation_transaction_id_start_automation_transactions_id_fk" FOREIGN KEY ("start_automation_transaction_id") REFERENCES "start_automation_transactions"("id") ON DELETE no action ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "start_automation_transactions" ADD CONSTRAINT "start_automation_transactions_safe_id_safes_id_fk" FOREIGN KEY ("safe_id") REFERENCES "safes"("id") ON DELETE no action ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "start_automation_transactions" ADD CONSTRAINT "start_automation_transactions_created_by_users_id_fk" FOREIGN KEY ("created_by") REFERENCES "users"("id") ON DELETE no action ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
ALTER TABLE "signatures" ADD CONSTRAINT "signatures_start_automation_transaction_id_wallet_id_unique" UNIQUE("start_automation_transaction_id","wallet_id");