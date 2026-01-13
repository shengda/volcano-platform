CREATE TABLE IF NOT EXISTS "slack_auth" (
	"id" varchar(32) PRIMARY KEY DEFAULT next_id('slk'::VARCHAR) NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"user_id" varchar(256) NOT NULL,
	"slack_user_id" varchar(256) NOT NULL,
	"bot_token" varchar(256) NOT NULL,
	"user_access_token" varchar(256) NOT NULL,
	"team_id" varchar(256) NOT NULL,
	"team_name" varchar(256) NOT NULL
);
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "slack_auth" ADD CONSTRAINT "slack_auth_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE no action ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
