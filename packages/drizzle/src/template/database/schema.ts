import { defaultColumns } from "../../database/helpers";
import { UserId, users } from "../../database/schema";
import { defaultTransactionColumns } from "../../database/schema";
import {
  OrganizationId,
  organizations,
} from "../../organization/database/schema";
import { FountainId } from "@fountain/common/src/FountainId";
import { ChainId } from "@fountain/protocol-sdk/src/types/ChainId";
import { pgTable } from "drizzle-orm/pg-core";
import { varchar } from "drizzle-orm/pg-core";

export const templateIdPrefix = "tpl";
export type TemplateId = FountainId<typeof templateIdPrefix>;

export const templates = pgTable("templates", {
  ...defaultColumns(templateIdPrefix),
  ...defaultTransactionColumns(),
  chainId: varchar("chain_id", { length: 32 }).$type<ChainId>().notNull(),
  createdBy: varchar("created_by", { length: 32 })
    .$type<UserId>()
    .notNull()
    .references(() => users.id),
  organizationId: varchar("organization_id", { length: 32 })
    .$type<OrganizationId>()
    .notNull()
    .references(() => organizations.id),
  name: varchar("name", { length: 255 }).notNull(),
});
