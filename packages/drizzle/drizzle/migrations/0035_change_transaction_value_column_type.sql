CREATE DOMAIN unconstrained_bigint AS NUMERIC
CHECK (SCALE(VALUE) = 0);
--> statement-breakpoint
ALTER TABLE "delegate_swaps" ALTER COLUMN "sell_amount" SET DATA TYPE unconstrained_bigint;--> statement-breakpoint
ALTER TABLE "delegate_swaps" ALTER COLUMN "buy_amount" SET DATA TYPE unconstrained_bigint;--> statement-breakpoint
ALTER TABLE "delegate_transfers" ALTER COLUMN "amount" SET DATA TYPE unconstrained_bigint;--> statement-breakpoint
ALTER TABLE "owner_swaps" ALTER COLUMN "sell_amount" SET DATA TYPE unconstrained_bigint;--> statement-breakpoint
ALTER TABLE "owner_swaps" ALTER COLUMN "buy_amount" SET DATA TYPE unconstrained_bigint;--> statement-breakpoint
ALTER TABLE "owner_transfers" ALTER COLUMN "amount" SET DATA TYPE unconstrained_bigint;