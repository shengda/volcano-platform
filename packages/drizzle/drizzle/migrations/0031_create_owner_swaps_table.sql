DO $$ BEGIN
 CREATE TYPE "swap_type" AS ENUM('Uniswap', 'ZeroEx');
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "owner_swaps" (
	"id" varchar(32) PRIMARY KEY DEFAULT next_id('owx'::VARCHAR) NOT NULL,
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
	"sell_token" varchar(42) NOT NULL,
	"buy_token" varchar(42) NOT NULL,
	"sell_amount" bigint NOT NULL,
	"buy_amount" bigint NOT NULL,
	"recipient" varchar(42) NOT NULL,
	"type" "swap_type" NOT NULL,
	CONSTRAINT "owner_swaps_safe_tx_hash_unique" UNIQUE("safe_tx_hash")
);
--> statement-breakpoint
ALTER TABLE "signatures" ADD COLUMN "owner_swap_id" varchar(32);--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "signatures" ADD CONSTRAINT "signatures_owner_swap_id_owner_swaps_id_fk" FOREIGN KEY ("owner_swap_id") REFERENCES "owner_swaps"("id") ON DELETE no action ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "owner_swaps" ADD CONSTRAINT "owner_swaps_safe_id_safes_id_fk" FOREIGN KEY ("safe_id") REFERENCES "safes"("id") ON DELETE no action ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "owner_swaps" ADD CONSTRAINT "owner_swaps_created_by_users_id_fk" FOREIGN KEY ("created_by") REFERENCES "users"("id") ON DELETE no action ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
ALTER TABLE "signatures" ADD CONSTRAINT "signatures_owner_swap_id_wallet_id_unique" UNIQUE("owner_swap_id","wallet_id");