UPDATE "start_automation_transactions"
  SET "type" = 'start'
  WHERE "type" IS NULL;

ALTER TABLE "start_automation_transactions" ALTER COLUMN "type" SET NOT NULL;