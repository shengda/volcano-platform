import { WalletId, wallets } from ".";
import { defaultColumns, defaultTimestamps } from "../../../database/helpers";
import { OrganizationId, organizations } from "../../../database/schema";
import { FountainId } from "@fountain/common/src/FountainId";
import { relations } from "drizzle-orm";
import { pgTable, varchar, unique, primaryKey } from "drizzle-orm/pg-core";

export const walletGroupIdPrefix = "wgp";
export type WalletGroupId = FountainId<typeof walletGroupIdPrefix>;

export const walletGroups = pgTable(
  "wallet_groups",
  {
    ...defaultColumns(walletGroupIdPrefix),
    name: varchar("name", { length: 256 }).notNull(),
    organizationId: varchar("organization_id", { length: 32 })
      .$type<OrganizationId>()
      .notNull()
      .references(() => organizations.id),
  },
  (t) => ({
    unq: unique().on(t.organizationId, t.name),
  }),
);

export const walletGroupsRelations = relations(walletGroups, ({ many }) => ({
  wallets: many(walletsToGroups),
}));

export const walletsToGroups = pgTable(
  "wallets_to_groups",
  {
    walletId: varchar("wallet_id", { length: 32 })
      .$type<WalletId>()
      .notNull()
      .references(() => wallets.id),
    groupId: varchar("group_id", { length: 32 })
      .$type<WalletGroupId>()
      .notNull()
      .references(() => walletGroups.id),
    organizationId: varchar("organization_id", { length: 32 })
      .$type<OrganizationId>()
      .notNull()
      .references(() => organizations.id),
    ...defaultTimestamps(),
  },
  (t) => ({
    pk: primaryKey({ columns: [t.groupId, t.walletId] }),
  }),
);

export const walletsToGroupsRelations = relations(
  walletsToGroups,
  ({ one }) => ({
    wallet: one(wallets, {
      fields: [walletsToGroups.walletId],
      references: [wallets.id],
    }),
    group: one(walletGroups, {
      fields: [walletsToGroups.groupId],
      references: [walletGroups.id],
    }),
  }),
);
