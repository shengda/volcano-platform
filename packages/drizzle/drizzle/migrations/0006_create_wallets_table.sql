DO $$ BEGIN
 CREATE TYPE "wallet_status" AS ENUM('PENDING', 'ACTIVE', 'REJECTED', 'DELETED');
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
DO $$ BEGIN
 CREATE TYPE "wallet_types" AS ENUM('INTERNAL', 'EXTERNAL');
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "wallets" (
	"id" varchar(32) PRIMARY KEY DEFAULT next_id('wal'::VARCHAR) NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"name" varchar(256) NOT NULL,
	"type" "wallet_types" NOT NULL,
	"status" "wallet_status" NOT NULL,
	"address" varchar(42) NOT NULL,
	"organization_id" varchar(32) NOT NULL,
	"user_id" varchar(32)
	-- user must be defined for internal wallets
	CONSTRAINT "if_internal_wallet_then_user_id_not_null"
		CHECK (type <> 'INTERNAL' OR user_id IS NOT NULL)
);
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "wallets" ADD CONSTRAINT "wallets_organization_id_organizations_id_fk" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE no action ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "wallets" ADD CONSTRAINT "wallets_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE no action ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
CREATE UNIQUE INDEX "unique_organization_wallet" ON "wallets" (organization_id, address) WHERE status IN ('ACTIVE', 'PENDING');
