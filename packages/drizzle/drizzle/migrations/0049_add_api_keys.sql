CREATE TABLE IF NOT EXISTS "api_keys" (
	"id" varchar(32) PRIMARY KEY DEFAULT next_id('apk'::VARCHAR) NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"name" varchar(256) NOT NULL,
	"key" varchar(256) NOT NULL,
	"user_id" varchar(256) NOT NULL,
	"last_used" timestamp,
	CONSTRAINT "api_keys_key_unique" UNIQUE("key")
);
