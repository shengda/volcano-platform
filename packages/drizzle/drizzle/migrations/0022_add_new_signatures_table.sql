CREATE TABLE IF NOT EXISTS "signatures_old" (
	"id" varchar(32) PRIMARY KEY DEFAULT next_id('sig'::VARCHAR) NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"transaction_id" varchar(32) NOT NULL,
	"wallet_id" varchar(32) NOT NULL,
	"signature" text NOT NULL,
	CONSTRAINT "signatures_old_transaction_id_wallet_id_unique" UNIQUE("transaction_id","wallet_id")
);
--> statement-breakpoint
ALTER TABLE "signatures" DROP CONSTRAINT "signatures_transaction_id_wallet_id_unique";--> statement-breakpoint
ALTER TABLE "signatures" DROP CONSTRAINT "signatures_transaction_id_transactions_id_fk";
--> statement-breakpoint
ALTER TABLE "signatures" ADD COLUMN "owner_transfer_id" varchar(32);--> statement-breakpoint
ALTER TABLE "signatures" ADD COLUMN "delegate_transfer_id" varchar(32);--> statement-breakpoint
ALTER TABLE "signatures" ADD COLUMN "reject_transaction_id" varchar(32);--> statement-breakpoint
ALTER TABLE "signatures" ADD COLUMN "policy_update_transaction_id" varchar(32);--> statement-breakpoint
ALTER TABLE "signatures" ADD COLUMN "safe_ownership_transaction_id" varchar(32);--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "signatures" ADD CONSTRAINT "signatures_owner_transfer_id_owner_transfers_id_fk" FOREIGN KEY ("owner_transfer_id") REFERENCES "owner_transfers"("id") ON DELETE no action ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "signatures" ADD CONSTRAINT "signatures_delegate_transfer_id_delegate_transfers_id_fk" FOREIGN KEY ("delegate_transfer_id") REFERENCES "delegate_transfers"("id") ON DELETE no action ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "signatures" ADD CONSTRAINT "signatures_reject_transaction_id_reject_transactions_id_fk" FOREIGN KEY ("reject_transaction_id") REFERENCES "reject_transactions"("id") ON DELETE no action ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "signatures" ADD CONSTRAINT "signatures_policy_update_transaction_id_policy_update_transactions_id_fk" FOREIGN KEY ("policy_update_transaction_id") REFERENCES "policy_update_transactions"("id") ON DELETE no action ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "signatures" ADD CONSTRAINT "signatures_safe_ownership_transaction_id_safe_ownership_transactions_id_fk" FOREIGN KEY ("safe_ownership_transaction_id") REFERENCES "safe_ownership_transactions"("id") ON DELETE no action ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
ALTER TABLE "signatures" DROP COLUMN IF EXISTS "transaction_id";--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "signatures_old" ADD CONSTRAINT "signatures_old_transaction_id_transactions_id_fk" FOREIGN KEY ("transaction_id") REFERENCES "transactions"("id") ON DELETE no action ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "signatures_old" ADD CONSTRAINT "signatures_old_wallet_id_wallets_id_fk" FOREIGN KEY ("wallet_id") REFERENCES "wallets"("id") ON DELETE no action ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
ALTER TABLE "signatures" ADD CONSTRAINT "signatures_owner_transfer_id_wallet_id_unique" UNIQUE("owner_transfer_id","wallet_id");--> statement-breakpoint
ALTER TABLE "signatures" ADD CONSTRAINT "signatures_delegate_transfer_id_wallet_id_unique" UNIQUE("delegate_transfer_id","wallet_id");--> statement-breakpoint
ALTER TABLE "signatures" ADD CONSTRAINT "signatures_reject_transaction_id_wallet_id_unique" UNIQUE("reject_transaction_id","wallet_id");--> statement-breakpoint
ALTER TABLE "signatures" ADD CONSTRAINT "signatures_policy_update_transaction_id_wallet_id_unique" UNIQUE("policy_update_transaction_id","wallet_id");--> statement-breakpoint
ALTER TABLE "signatures" ADD CONSTRAINT "signatures_safe_ownership_transaction_id_wallet_id_unique" UNIQUE("safe_ownership_transaction_id","wallet_id");