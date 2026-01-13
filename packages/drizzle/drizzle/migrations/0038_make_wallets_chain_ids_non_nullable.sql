-- __Backfill of the `wallets.chain_ids` field__
--
-- All existing chain_ids should be set to an array that contains ANY_CHAIN_ID ("0").
UPDATE "wallets"
  SET "chain_ids" = '{"0"}'
  WHERE "chain_ids" IS NULL;

ALTER TABLE "wallets" ALTER COLUMN "chain_ids" SET NOT NULL;