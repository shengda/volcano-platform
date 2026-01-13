import { defaultColumns } from "../../database/helpers";
import { OrganizationId, organizations } from "../../database/schema";
import { FountainId } from "@fountain/common/src/FountainId";
import { Address } from "@fountain/protocol-sdk/src/types/Address";
import { ChainId } from "@fountain/protocol-sdk/src/types/ChainId";
import { relations } from "drizzle-orm";
import { pgTable, varchar, text, unique } from "drizzle-orm/pg-core";

export const customAbiIdPrefix = "abi";
export type AbiId = FountainId<typeof customAbiIdPrefix>;

export const customAbis = pgTable(
  "custom_abis",
  {
    ...defaultColumns(customAbiIdPrefix),
    contractAddress: varchar("contract_address", {
      length: 42,
    })
      .$type<Address>()
      .notNull(),
    organizationId: varchar("organization_id", { length: 32 })
      .$type<OrganizationId>()
      .notNull()
      .references(() => organizations.id),
    abi: text("abi").notNull(),
    chainId: varchar("chain_id", { length: 32 }).$type<ChainId>().notNull(),
    name: varchar("name", { length: 255 }).notNull(),
  },
  (t) => ({
    unq: unique().on(t.contractAddress, t.organizationId, t.chainId),
  }),
);

export const customAbisRelations = relations(customAbis, ({ one }) => ({
  organization: one(organizations, {
    fields: [customAbis.organizationId],
    references: [organizations.id],
  }),
}));
