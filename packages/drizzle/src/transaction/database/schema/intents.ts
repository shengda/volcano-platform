import { defaultColumns } from "../../../database/helpers";
import { SafeId, UserId, safes, users } from "../../../database/schema";
import { unconstrainedBigInt } from "../../../database/types";
import { signatures } from "./signatures";
import { FountainId } from "@fountain/common/src/FountainId";
import { relations } from "drizzle-orm";
import { pgEnum } from "drizzle-orm/pg-core";
import { pgTable, varchar, json, boolean } from "drizzle-orm/pg-core";

const defaultIntentColumns = () => ({
  nonce: varchar("nonce", { length: 66 }).notNull(),
  deadline: unconstrainedBigInt("deadline").notNull(),
});

export const safeIntentIdPrefix = "sin";
export type SafeIntentId = FountainId<typeof safeIntentIdPrefix>;

export const intentStatus = pgEnum("intent_status", [
  "PROPOSED",
  "ACTIVE",
  "COMPLETE",
  "CANCELLED",
]);

export const safeIntents = pgTable("safe_intent", {
  ...defaultColumns(safeIntentIdPrefix),
  ...defaultIntentColumns(),
  safeId: varchar("safe_id", { length: 32 })
    .$type<SafeId>()
    .notNull()
    .references(() => safes.id),
  createdBy: varchar("created_by", { length: 32 })
    .$type<UserId>()
    .notNull()
    .references(() => users.id),
  safeIntentHash: varchar("safe_intent_hash", { length: 66 })
    .notNull()
    .unique(),
  safeIntentJson: json("safe_intent_json").notNull(),
  status: intentStatus("status").notNull(),
  name: varchar("name", { length: 255 }),
  isForPlayground: boolean("is_for_playground").notNull().default(false),
  groupId: varchar("group_id", { length: 32 })
    .$type<SafeIntentGroupId>()
    .references(() => safeIntentsGroups.id),
});

export const safeIntentsGroupIdPrefix = "sgr";
export type SafeIntentGroupId = FountainId<typeof safeIntentsGroupIdPrefix>;

export const safeIntentsGroups = pgTable("safe_intent_group", {
  ...defaultColumns(safeIntentsGroupIdPrefix),
  safeId: varchar("safe_id", { length: 32 })
    .$type<SafeId>()
    .notNull()
    .references(() => safes.id),
  name: varchar("name", { length: 255 }),
});

export const safeIntentRelations = relations(safeIntents, ({ one, many }) => ({
  safe: one(safes, {
    fields: [safeIntents.safeId],
    references: [safes.id],
  }),
  createdBy: one(users, {
    fields: [safeIntents.createdBy],
    references: [users.id],
  }),
  signatures: many(signatures),
}));
