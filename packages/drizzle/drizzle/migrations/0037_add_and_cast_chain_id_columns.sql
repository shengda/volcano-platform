ALTER TABLE "safes" ALTER COLUMN "chain_id" SET DATA TYPE varchar(42);--> statement-breakpoint
ALTER TABLE "custom_abis" ALTER COLUMN "chain_id" SET DATA TYPE varchar(32);--> statement-breakpoint
ALTER TABLE "wallets" ADD COLUMN "chain_ids" varchar(32)[];