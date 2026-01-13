import { defaultColumns, defaultTimestamps } from "../../database/helpers";
import { users, rolesEnum, UserId } from "../../database/schema";
import { contacts, wallets } from "../../wallet/database/schema";
import { FountainId } from "@fountain/common/src/FountainId";
import { relations } from "drizzle-orm";
import { pgEnum } from "drizzle-orm/pg-core";
import { pgTable, primaryKey, varchar } from "drizzle-orm/pg-core";

export const organizationIdPrefix = "org";
export type OrganizationId = FountainId<typeof organizationIdPrefix>;

export const organizations = pgTable("organizations", {
  ...defaultColumns(organizationIdPrefix),
  name: varchar("name", { length: 256 }).notNull(),
});

export const userStatusEnum = pgEnum("userStatus", ["ACTIVE", "DEACTIVATED"]);

export const usersToOrganizations = pgTable(
  "users_to_organizations",
  {
    userId: varchar("user_id", { length: 32 })
      .$type<UserId>()
      .notNull()
      .references(() => users.id),
    organizationId: varchar("organization_id", { length: 32 })
      .$type<OrganizationId>()
      .notNull()
      .references(() => organizations.id),
    role: rolesEnum("role").notNull(),
    userStatus: userStatusEnum("status").notNull(),
    ...defaultTimestamps(),
  },
  (t) => ({
    pk: primaryKey({ columns: [t.userId, t.organizationId] }),
  }),
);

export const organizationsRelations = relations(organizations, ({ many }) => ({
  usersToOrganizations: many(usersToOrganizations),
  wallets: many(wallets),
  contacts: many(contacts),
}));

export const usersToOrganizationsRelations = relations(
  usersToOrganizations,
  ({ one }) => ({
    user: one(users, {
      fields: [usersToOrganizations.userId],
      references: [users.id],
    }),
    organization: one(organizations, {
      fields: [usersToOrganizations.organizationId],
      references: [organizations.id],
    }),
  }),
);
