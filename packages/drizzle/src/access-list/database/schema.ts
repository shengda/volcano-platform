import { defaultColumns } from "../../database/helpers";
import { Email } from "@fountain/common/src/Email";
import { pgTable, varchar } from "drizzle-orm/pg-core";

export const accessList = pgTable("access_list", {
  ...defaultColumns("onb"),
  firstName: varchar("first_name", { length: 256 }).notNull(),
  lastName: varchar("last_name", { length: 256 }).notNull(),
  email: varchar("email", { length: 256 }).$type<Email>().unique().notNull(),
});
