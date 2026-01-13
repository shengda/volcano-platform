ALTER TABLE "safe_intent" RENAME COLUMN "safe_action_hash" TO "safe_intent_hash";--> statement-breakpoint
ALTER TABLE "safe_intent" RENAME COLUMN "safe_action_json" TO "safe_intent_json";--> statement-breakpoint
ALTER TABLE "safe_intent" DROP CONSTRAINT "safe_intent_safe_action_hash_unique";--> statement-breakpoint
ALTER TABLE "safe_intent" ALTER COLUMN "nonce" SET DATA TYPE varchar(66);--> statement-breakpoint
ALTER TABLE "safe_intent" ALTER COLUMN "deadline" SET DATA TYPE unconstrained_bigint;--> statement-breakpoint
ALTER TABLE "safe_intent" ADD CONSTRAINT "safe_intent_safe_intent_hash_unique" UNIQUE("safe_intent_hash");