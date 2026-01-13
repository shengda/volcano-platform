import { defaultColumns, defaultSignature } from "../../../database/helpers";
import {
  OrganizationId,
  organizations,
  UserId,
  users,
} from "../../../database/schema";
import { ContactId, contacts } from "./contacts";
import { walletsToGroups } from "./walletGroups";
import { FountainId } from "@fountain/common/src/FountainId";
import { Address } from "@fountain/protocol-sdk/src/types/Address";
import { ChainId } from "@fountain/protocol-sdk/src/types/ChainId";
import { relations } from "drizzle-orm";
import { pgEnum, pgTable, varchar } from "drizzle-orm/pg-core";

export const walletStatusEnum = pgEnum("wallet_status", [
  "PENDING",
  "ACTIVE",
  "REJECTED",
  "DELETED",
]);

export const walletIdPrefix = "wal";
export type WalletId = FountainId<typeof walletIdPrefix>;

export const wallets = pgTable("wallets", {
  ...defaultColumns(walletIdPrefix),
  name: varchar("name", { length: 256 }).notNull(),
  status: walletStatusEnum("status").notNull(),
  address: varchar("address", { length: 42 }).$type<Address>().notNull(),
  organizationId: varchar("organization_id", { length: 32 })
    .$type<OrganizationId>()
    .notNull()
    .references(() => organizations.id),
  contactId: varchar("contact_id", { length: 32 })
    .$type<ContactId>()
    .references(() => contacts.id)
    .notNull(),
  createdBy: varchar("created_by", { length: 32 })
    .$type<UserId>()
    .references(() => users.id)
    .notNull(),
  chainIds: varchar("chain_ids", { length: 32 })
    .array()
    .$type<ChainId[]>()
    .notNull(),

  ...defaultSignature(),
  // Constraint to ensure internal wallets have a user_id
  // Unique index on (organization_id, address) where status is 'ACTIVE' or 'PENDING'
});

export const walletsRelations = relations(wallets, ({ one, many }) => ({
  createdBy: one(users, {
    fields: [wallets.createdBy],
    references: [users.id],
  }),
  organization: one(organizations, {
    fields: [wallets.organizationId],
    references: [organizations.id],
  }),
  contact: one(contacts, {
    fields: [wallets.contactId],
    references: [contacts.id],
  }),
  groups: many(walletsToGroups),
}));
