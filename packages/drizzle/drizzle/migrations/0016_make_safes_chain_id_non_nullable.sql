-- __Backfill of the `safe.chain_id` field__
--
-- All existing chain_ids should be set to Sepolia.
UPDATE "safes"
  SET "chain_id" = 11155111
  WHERE "chain_id" IS NULL;

ALTER TABLE "safes" ALTER COLUMN "chain_id" SET NOT NULL;
