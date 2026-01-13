-- First add the column, nullable
ALTER TABLE "safe_intent" ADD COLUMN "is_for_playground" boolean DEFAULT false;

-- Then set all existing records to false
UPDATE "safe_intent" SET "is_for_playground" = false;

-- Finally, make the column non-nullable
ALTER TABLE "safe_intent" ALTER COLUMN "is_for_playground" SET NOT NULL;
