ALTER TYPE "swap_type" ADD VALUE 'LiFi';--> statement-breakpoint
ALTER TABLE "delegate_swaps" ALTER COLUMN "buy_amount" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "owner_swaps" ALTER COLUMN "buy_amount" DROP NOT NULL;