CREATE TABLE IF NOT EXISTS "custom_abis" (
	"id" varchar(32) PRIMARY KEY DEFAULT next_id('abi'::VARCHAR) NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"contract_address" varchar(42) NOT NULL,
	"organization_id" varchar(32) NOT NULL,
	"abi" text NOT NULL,
	"chain_id" bigint NOT NULL,
	"name" varchar(255) NOT NULL,
	CONSTRAINT "custom_abis_contract_address_organization_id_unique" UNIQUE("contract_address","organization_id")
);
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "custom_abis" ADD CONSTRAINT "custom_abis_organization_id_organizations_id_fk" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE no action ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
