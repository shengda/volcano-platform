import { defaultColumns } from "../../database/helpers";
import { slackUsers } from "../../integrations/database/schema";
import { usersToOrganizations } from "../../organization/database/schema";
import { contacts } from "../../wallet/database/schema/contacts";
import { wallets } from "../../wallet/database/schema/wallets";
import { Email } from "@fountain/common/src/Email";
import { FountainId } from "@fountain/common/src/FountainId";
import { relations } from "drizzle-orm";
import { pgTable, varchar } from "drizzle-orm/pg-core";

export const userIdPrefix = "usr";
export type UserId = FountainId<typeof userIdPrefix>;

export const users = pgTable("users", {
  ...defaultColumns(userIdPrefix),
  firstName: varchar("first_name", { length: 256 }).notNull(),
  lastName: varchar("last_name", { length: 256 }).notNull(),
  email: varchar("email", { length: 256 }).$type<Email>().unique().notNull(),
});

export const usersRelations = relations(users, ({ one, many }) => ({
  usersToOrganizations: many(usersToOrganizations),
  wallets: many(wallets),
  createdContacts: many(contacts),
  slackUsers: one(slackUsers),
}));
