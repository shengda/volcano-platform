DO $$ BEGIN
 CREATE TYPE "delegate_transaction_status" AS ENUM('ACTIVE', 'REJECTED');
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
ALTER TABLE "delegate_transfers" ADD COLUMN "status" "delegate_transaction_status";