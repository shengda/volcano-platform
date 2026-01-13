CREATE TABLE IF NOT EXISTS "slack_bots" (
	"id" varchar(32) PRIMARY KEY DEFAULT next_id('sbt'::VARCHAR) NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"bot_slack_id" varchar(256) NOT NULL,
	"bot_token" varchar(256) NOT NULL,
	"slack_workspace_id" varchar(256) NOT NULL,
	"slack_workspace_name" varchar(256) NOT NULL,
	"scopes" varchar(256)[] NOT NULL,
	CONSTRAINT "slack_bots_slack_workspace_id_unique" UNIQUE("slack_workspace_id")
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "slack_users" (
	"id" varchar(32) PRIMARY KEY DEFAULT next_id('slr'::VARCHAR) NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"user_id" varchar(256) NOT NULL,
	"slack_user_id" varchar(256) NOT NULL,
	"user_access_token" varchar(256) NOT NULL,
	"scopes" varchar(256)[] NOT NULL,
	"bot_id" varchar(256) NOT NULL,
	CONSTRAINT "slack_users_slack_user_id_unique" UNIQUE("slack_user_id")
);
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "slack_users" ADD CONSTRAINT "slack_users_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE no action ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "slack_users" ADD CONSTRAINT "slack_users_bot_id_slack_bots_id_fk" FOREIGN KEY ("bot_id") REFERENCES "slack_bots"("id") ON DELETE no action ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint

-- Insert data from slack_auth into slack_bots
INSERT INTO "slack_bots" ("bot_slack_id", "bot_token", "slack_workspace_id", "slack_workspace_name", "scopes")
SELECT
  '' AS "bot_slack_id",
  sa."bot_token",
  sa."team_id" AS "slack_workspace_id",
  sa."team_name" AS "slack_workspace_name",
  ARRAY[]::VARCHAR[] AS "scopes"
FROM (
  SELECT DISTINCT "bot_token", "team_id", "team_name"
  FROM "slack_auth"
) sa
ON CONFLICT ("slack_workspace_id") DO NOTHING;
--> statement-breakpoint

-- Insert data from slack_auth into slack_users
INSERT INTO "slack_users" ("user_id", "slack_user_id", "user_access_token", "scopes", "bot_id")
SELECT
  sa."user_id",
  sa."slack_user_id",
  sa."user_access_token",
  ARRAY[]::VARCHAR[] AS "scopes",
  sb."id" AS "bot_id"
FROM "slack_auth" sa
JOIN "slack_bots" sb ON sa."bot_token" = sb."bot_token"
ON CONFLICT ("slack_user_id") DO NOTHING;
