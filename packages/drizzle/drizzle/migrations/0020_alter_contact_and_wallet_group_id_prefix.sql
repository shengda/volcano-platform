ALTER TABLE "contacts" ALTER COLUMN "id" SET DEFAULT next_id('con'::VARCHAR);--> statement-breakpoint
ALTER TABLE "wallet_groups" ALTER COLUMN "id" SET DEFAULT next_id('wgp'::VARCHAR);