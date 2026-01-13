DO $$ BEGIN
 CREATE TYPE "automation_tx_type" AS ENUM('start', 'cancel');
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
ALTER TABLE "start_automation_transactions" ADD COLUMN "type" "automation_tx_type";