CREATE TABLE IF NOT EXISTS "gelato_check_results" (
	"id" varchar(32) PRIMARY KEY DEFAULT next_id('gel'::VARCHAR) NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"chain_id" integer NOT NULL,
	"automation_manager_address" varchar(42),
	"task_id" varchar(256) NOT NULL,
	"safe_address" varchar(42),
	"can_exec" boolean NOT NULL,
	"exec_data" json,
	"error_message" text
);
