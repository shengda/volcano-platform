CREATE TABLE IF NOT EXISTS "wallet_connect_txs" (
	"id" varchar(32) PRIMARY KEY DEFAULT next_id('wct'::VARCHAR) NOT NULL,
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
	"user_title" varchar(256) NOT NULL,
	"user_description" varchar(256),
	"pairing_topic" varchar(256) NOT NULL,
	"topic" varchar(256) NOT NULL,
	"source_name" varchar(256),
	"request_payload" json NOT NULL,
	"gas" varchar,
	CONSTRAINT "wallet_connect_txs_safe_tx_hash_unique" UNIQUE("safe_tx_hash")
);
--> statement-breakpoint
ALTER TABLE "signatures" ADD COLUMN "wallet_connect_tx_id" varchar(32);--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "signatures" ADD CONSTRAINT "signatures_wallet_connect_tx_id_wallet_connect_txs_id_fk" FOREIGN KEY ("wallet_connect_tx_id") REFERENCES "wallet_connect_txs"("id") ON DELETE no action ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "wallet_connect_txs" ADD CONSTRAINT "wallet_connect_txs_safe_id_safes_id_fk" FOREIGN KEY ("safe_id") REFERENCES "safes"("id") ON DELETE no action ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "wallet_connect_txs" ADD CONSTRAINT "wallet_connect_txs_created_by_users_id_fk" FOREIGN KEY ("created_by") REFERENCES "users"("id") ON DELETE no action ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
ALTER TABLE "signatures" ADD CONSTRAINT "signatures_wallet_connect_tx_id_wallet_id_unique" UNIQUE("wallet_connect_tx_id","wallet_id");