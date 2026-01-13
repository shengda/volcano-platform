import { defaultColumns } from "../../database/helpers";
import { users } from "../../user/database/schema";
import { FountainId } from "@fountain/common/src/FountainId";
import { relations } from "drizzle-orm";
import { pgTable, varchar, timestamp } from "drizzle-orm/pg-core";

export const apiKeyIdPrefix = "apk";
export type ApiKeyId = FountainId<typeof apiKeyIdPrefix>;

export const apiKeys = pgTable("api_keys", {
  ...defaultColumns(apiKeyIdPrefix),
  name: varchar("name", { length: 256 }).notNull(),
  key: varchar("key", { length: 256 }).notNull().unique(),
  userId: varchar("user_id", { length: 256 }).notNull(),
  lastUsed: timestamp("last_used"),
});

export const apiKeysRelations = relations(apiKeys, ({ one }) => ({
  user: one(users, {
    fields: [apiKeys.userId],
    references: [users.id],
  }),
}));
