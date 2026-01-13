import { defaultColumns } from "../../database/helpers";
import {
  OrganizationId,
  UserId,
  organizations,
  rolesEnum,
  users,
} from "../../database/schema";
import { Email } from "@fountain/common/src/Email";
import { FountainId } from "@fountain/common/src/FountainId";
import { relations } from "drizzle-orm";
import {
  pgTable,
  timestamp,
  varchar,
  unique,
  pgEnum,
} from "drizzle-orm/pg-core";

export const invitationStatus = pgEnum("invitation_status", [
  "ACCEPTED",
  "PENDING",
  "REJECTED",
]);

export const invitationIdPrefix = "inv";
export type InvitationId = FountainId<typeof invitationIdPrefix>;

export const invitations = pgTable(
  "invitations",
  {
    ...defaultColumns(invitationIdPrefix),
    firstName: varchar("first_name", { length: 256 }).notNull(),
    lastName: varchar("last_name", { length: 256 }).notNull(),
    email: varchar("email", { length: 256 }).$type<Email>().notNull(),
    organizationId: varchar("organization_id", { length: 32 })
      .$type<OrganizationId>()
      .notNull()
      .references(() => organizations.id),
    status: invitationStatus("status").notNull(),
    role: rolesEnum("role").notNull(),
    invitedByUserId: varchar("invited_by_user_id", { length: 32 })
      .$type<UserId>()
      .notNull()
      .references(() => users.id),
    expiry: timestamp("expiry", { withTimezone: true }).notNull(),
  },
  (t) => ({
    unq: unique().on(t.email, t.organizationId),
  }),
);

export const invitationsRelations = relations(invitations, ({ one }) => ({
  user: one(users, {
    fields: [invitations.invitedByUserId],
    references: [users.id],
  }),
  organization: one(organizations, {
    fields: [invitations.organizationId],
    references: [organizations.id],
  }),
}));
