CREATE TABLE IF NOT EXISTS "delegate_transfers" (
	"id" varchar(32) PRIMARY KEY DEFAULT next_id('dtx'::VARCHAR) NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"safe_id" varchar(32) NOT NULL,
	"to" varchar(42) NOT NULL,
	"value" varchar NOT NULL,
	"data" varchar NOT NULL,
	"operation" integer NOT NULL,
	"created_by" varchar(32) NOT NULL,
	"delegate_tx_hash" varchar(66) NOT NULL,
	"transaction_index" integer NOT NULL,
	"delegate" varchar(42) NOT NULL,
	"group_id" varchar(66) NOT NULL,
	"token_address" varchar(42) NOT NULL,
	"to_address" varchar(42) NOT NULL,
	"amount" bigint NOT NULL,
	CONSTRAINT "delegate_transfers_delegate_tx_hash_unique" UNIQUE("delegate_tx_hash")
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "owner_transfers" (
	"id" varchar(32) PRIMARY KEY DEFAULT next_id('otx'::VARCHAR) NOT NULL,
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
	"token_address" varchar(42) NOT NULL,
	"to_address" varchar(42) NOT NULL,
	"amount" bigint NOT NULL,
	CONSTRAINT "owner_transfers_safe_tx_hash_unique" UNIQUE("safe_tx_hash")
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "policy_update_transactions" (
	"id" varchar(32) PRIMARY KEY DEFAULT next_id('ptx'::VARCHAR) NOT NULL,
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
	CONSTRAINT "policy_update_transactions_safe_tx_hash_unique" UNIQUE("safe_tx_hash")
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "reject_transactions" (
	"id" varchar(32) PRIMARY KEY DEFAULT next_id('rtx'::VARCHAR) NOT NULL,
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
	CONSTRAINT "reject_transactions_safe_tx_hash_unique" UNIQUE("safe_tx_hash")
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "safe_ownership_transactions" (
	"id" varchar(32) PRIMARY KEY DEFAULT next_id('stx'::VARCHAR) NOT NULL,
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
	"owners_to_add" varchar(42)[],
	"owners_to_remove" varchar(42)[],
	"new_threshold" integer,
	CONSTRAINT "safe_ownership_transactions_safe_tx_hash_unique" UNIQUE("safe_tx_hash")
);
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "delegate_transfers" ADD CONSTRAINT "delegate_transfers_safe_id_safes_id_fk" FOREIGN KEY ("safe_id") REFERENCES "safes"("id") ON DELETE no action ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "delegate_transfers" ADD CONSTRAINT "delegate_transfers_created_by_users_id_fk" FOREIGN KEY ("created_by") REFERENCES "users"("id") ON DELETE no action ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "owner_transfers" ADD CONSTRAINT "owner_transfers_safe_id_safes_id_fk" FOREIGN KEY ("safe_id") REFERENCES "safes"("id") ON DELETE no action ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "owner_transfers" ADD CONSTRAINT "owner_transfers_created_by_users_id_fk" FOREIGN KEY ("created_by") REFERENCES "users"("id") ON DELETE no action ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "policy_update_transactions" ADD CONSTRAINT "policy_update_transactions_safe_id_safes_id_fk" FOREIGN KEY ("safe_id") REFERENCES "safes"("id") ON DELETE no action ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "policy_update_transactions" ADD CONSTRAINT "policy_update_transactions_created_by_users_id_fk" FOREIGN KEY ("created_by") REFERENCES "users"("id") ON DELETE no action ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "reject_transactions" ADD CONSTRAINT "reject_transactions_safe_id_safes_id_fk" FOREIGN KEY ("safe_id") REFERENCES "safes"("id") ON DELETE no action ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "reject_transactions" ADD CONSTRAINT "reject_transactions_created_by_users_id_fk" FOREIGN KEY ("created_by") REFERENCES "users"("id") ON DELETE no action ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "safe_ownership_transactions" ADD CONSTRAINT "safe_ownership_transactions_safe_id_safes_id_fk" FOREIGN KEY ("safe_id") REFERENCES "safes"("id") ON DELETE no action ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "safe_ownership_transactions" ADD CONSTRAINT "safe_ownership_transactions_created_by_users_id_fk" FOREIGN KEY ("created_by") REFERENCES "users"("id") ON DELETE no action ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
