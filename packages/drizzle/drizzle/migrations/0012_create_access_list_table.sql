DO $$ BEGIN
 CREATE TYPE "access_list_status" AS ENUM('ACCEPTED', 'PENDING');
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "access_list" (
	"id" varchar(32) PRIMARY KEY DEFAULT next_id('onb'::VARCHAR) NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"first_name" varchar(256) NOT NULL,
	"last_name" varchar(256) NOT NULL,
	"email" varchar(256) NOT NULL,
	"status" "access_list_status" NOT NULL,
	"expiry" timestamp with time zone NOT NULL,
	CONSTRAINT "access_list_email_unique" UNIQUE("email")
);
