import { defaultColumns } from "../../../database/helpers";
import {
  OrganizationId,
  organizations,
  UserId,
  users,
  wallets,
} from "../../../database/schema";
import { Email } from "@fountain/common/src/Email";
import { FountainId } from "@fountain/common/src/FountainId";
import { relations } from "drizzle-orm";
import { pgEnum, pgTable, varchar, unique } from "drizzle-orm/pg-core";

export type ContactType = (typeof CONTACT_TYPES)[number];
export const CONTACT_TYPES = ["INTERNAL", "EXTERNAL"] as const;

export const contactTypesEnum = pgEnum("contact_types", CONTACT_TYPES);
export const entityTypesEnum = pgEnum("entity_types", [
  "INDIVIDUAL",
  "ORGANIZATION",
]);

export const contactIdPrefix = "con";
export type ContactId = FountainId<typeof contactIdPrefix>;

export const contacts = pgTable(
  "contacts",
  {
    ...defaultColumns(contactIdPrefix),
    type: contactTypesEnum("type").notNull(),
    email: varchar("email", { length: 256 }).$type<Email>().notNull(),
    organizationId: varchar("organization_id", { length: 32 })
      .$type<OrganizationId>()
      .notNull()
      .references(() => organizations.id),
    userId: varchar("user_id", { length: 32 })
      .$type<UserId>()
      .references(() => users.id),
    firstName: varchar("first_name", { length: 256 }).notNull(),
    lastName: varchar("last_name", { length: 256 }).notNull(),
    entity: entityTypesEnum("entity_type").notNull(),
    orgName: varchar("org_name", { length: 256 }),
    orgAddress: varchar("org_address", { length: 512 }),
    createdBy: varchar("created_by", { length: 32 })
      .$type<UserId>()
      .references(() => users.id)
      .notNull(),
    // Custom constraint defined in migration to ensure only organization type can have orgname and org address
  },
  (t) => ({
    unq: unique().on(t.organizationId, t.email),
  }),
);

export const contactsRelations = relations(contacts, ({ one, many }) => ({
  organization: one(organizations, {
    fields: [contacts.organizationId],
    references: [organizations.id],
  }),
  createdBy: one(users, {
    fields: [contacts.createdBy],
    references: [users.id],
  }),
  wallets: many(wallets),
}));
