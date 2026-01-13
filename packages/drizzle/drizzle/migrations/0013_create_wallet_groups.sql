CREATE TABLE IF NOT EXISTS "wallet_groups" (
	"id" varchar(32) PRIMARY KEY DEFAULT next_id('grp'::VARCHAR) NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"name" varchar(256) NOT NULL,
	"organization_id" varchar(32) NOT NULL,
	CONSTRAINT "wallet_groups_organization_id_name_unique" UNIQUE("organization_id","name")
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "wallets_to_groups" (
	"wallet_id" varchar(32) NOT NULL,
	"group_id" varchar(32) NOT NULL,
	"organization_id" varchar(32) NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT wallets_to_groups_group_id_wallet_id_pk PRIMARY KEY("group_id","wallet_id")
);
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "wallet_groups" ADD CONSTRAINT "wallet_groups_organization_id_organizations_id_fk" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE no action ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "wallets_to_groups" ADD CONSTRAINT "wallets_to_groups_wallet_id_wallets_id_fk" FOREIGN KEY ("wallet_id") REFERENCES "wallets"("id") ON DELETE no action ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "wallets_to_groups" ADD CONSTRAINT "wallets_to_groups_group_id_wallet_groups_id_fk" FOREIGN KEY ("group_id") REFERENCES "wallet_groups"("id") ON DELETE no action ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "wallets_to_groups" ADD CONSTRAINT "wallets_to_groups_organization_id_organizations_id_fk" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE no action ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
