import { defaultColumns } from "../../database/helpers";
import {
  OrganizationId,
  delegateTransfers,
  organizations,
  ownerTransfers,
  ownerSmartContractTransactions,
  policyUpdateTransactions,
  rejectTransactions,
  safeOwnershipTransactions,
  startAutomationTransactions,
  delegateSmartContractTransactions,
  ownerSwaps,
  walletConnectTxs,
} from "../../database/schema";
import { FountainId } from "@fountain/common/src/FountainId";
import { Address } from "@fountain/protocol-sdk/src/types/Address";
import { ChainId } from "@fountain/protocol-sdk/src/types/ChainId";
import { relations } from "drizzle-orm";
import { pgEnum, pgTable, varchar } from "drizzle-orm/pg-core";

export const safeIdPrefix = "saf";
export type SafeId = FountainId<typeof safeIdPrefix>;

export const safeStateEnum = pgEnum("safeState", ["ACTIVE", "HIDDEN"]);

export const safes = pgTable("safes", {
  ...defaultColumns(safeIdPrefix),
  organizationId: varchar("organization_id", { length: 32 })
    .$type<OrganizationId>()
    .notNull()
    .references(() => organizations.id),
  name: varchar("name", { length: 256 }).notNull(),
  address: varchar("address", { length: 42 }).$type<Address>().notNull(),
  chainId: varchar("chain_id", { length: 42 }).$type<ChainId>().notNull(),
  state: safeStateEnum("state").default("ACTIVE").notNull(),
});

export const safesRelations = relations(safes, ({ one, many }) => ({
  organization: one(organizations, {
    fields: [safes.organizationId],
    references: [organizations.id],
  }),
  ownerTransfers: many(ownerTransfers),
  ownerSwaps: many(ownerSwaps),
  ownerSmartContractTransactions: many(ownerSmartContractTransactions),
  delegateTransfers: many(delegateTransfers),
  delegateSmartContractTransactions: many(delegateSmartContractTransactions),
  rejectTransactions: many(rejectTransactions),
  policyUpdateTransactions: many(policyUpdateTransactions),
  safeOwnershipTransactions: many(safeOwnershipTransactions),
  startAutomationTransactions: many(startAutomationTransactions),
  walletConnectTransactions: many(walletConnectTxs),
}));
