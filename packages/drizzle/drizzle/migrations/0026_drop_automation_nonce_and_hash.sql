ALTER TABLE "start_automation_transactions" DROP CONSTRAINT "start_automation_transactions_automation_hash_unique";--> statement-breakpoint
ALTER TABLE "start_automation_transactions" DROP COLUMN IF EXISTS "automation_nonce";--> statement-breakpoint
ALTER TABLE "start_automation_transactions" DROP COLUMN IF EXISTS "automation_hash";