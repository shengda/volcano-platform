CREATE TABLE IF NOT EXISTS "owner_smart_contract_transactions" (
	"id" varchar(32) PRIMARY KEY DEFAULT next_id('osx'::VARCHAR) NOT NULL,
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
	CONSTRAINT "owner_smart_contract_transactions_safe_tx_hash_unique" UNIQUE("safe_tx_hash")
);
--> statement-breakpoint
ALTER TABLE "signatures" ADD COLUMN "owner_smart_contract_transaction_id" varchar(32);--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "signatures" ADD CONSTRAINT "signatures_owner_smart_contract_transaction_id_owner_smart_contract_transactions_id_fk" FOREIGN KEY ("owner_smart_contract_transaction_id") REFERENCES "owner_smart_contract_transactions"("id") ON DELETE no action ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "owner_smart_contract_transactions" ADD CONSTRAINT "owner_smart_contract_transactions_safe_id_safes_id_fk" FOREIGN KEY ("safe_id") REFERENCES "safes"("id") ON DELETE no action ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "owner_smart_contract_transactions" ADD CONSTRAINT "owner_smart_contract_transactions_created_by_users_id_fk" FOREIGN KEY ("created_by") REFERENCES "users"("id") ON DELETE no action ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
ALTER TABLE "signatures" ADD CONSTRAINT "signatures_owner_smart_contract_transaction_id_wallet_id_unique" UNIQUE("owner_smart_contract_transaction_id","wallet_id");