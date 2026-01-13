import { defaultColumns } from "../../../database/helpers";
import { UserId, users } from "../../../database/schema";
import { FountainId } from "@fountain/common/src/FountainId";
import { relations } from "drizzle-orm";
import { pgTable, varchar } from "drizzle-orm/pg-core";

/**
 * DEPRECATED TABLE, DO NOT USE
 */
export const slackIdPrefix = "slk";
export type SlackAuthId = FountainId<typeof slackIdPrefix>;
export const slackAuth = pgTable("slack_auth", {
  ...defaultColumns(slackIdPrefix),
  userId: varchar("user_id", { length: 256 })
    .$type<UserId>()
    .references(() => users.id)
    .notNull(),
  slackUserId: varchar("slack_user_id", { length: 256 }).notNull(),
  botToken: varchar("bot_token", { length: 256 }).notNull(),
  userAccessToken: varchar("user_access_token", { length: 256 }).notNull(),
  teamId: varchar("team_id", { length: 256 }).notNull(),
  teamName: varchar("team_name", { length: 256 }).notNull(),
});

export const slackUserIdPrefix = "slr";
export type SlackUserId = FountainId<typeof slackUserIdPrefix>;

export const slackUsers = pgTable("slack_users", {
  ...defaultColumns(slackUserIdPrefix),
  userId: varchar("user_id", { length: 256 })
    .$type<UserId>()
    .references(() => users.id)
    .notNull(),
  slackUserId: varchar("slack_user_id", { length: 256 }).notNull().unique(),
  userAccessToken: varchar("user_access_token", { length: 256 }).notNull(),
  scopes: varchar("scopes", { length: 256 }).array().notNull(),
  botId: varchar("bot_id", { length: 256 })
    .$type<SlackBotId>()
    .references(() => slackBots.id)
    .notNull(),
});

export const slackUsersRelations = relations(slackUsers, ({ one }) => ({
  users: one(users, { fields: [slackUsers.userId], references: [users.id] }),
  slackBots: one(slackBots, {
    fields: [slackUsers.botId],
    references: [slackBots.id],
  }),
}));

export const slackBotPrefix = "sbt";
export type SlackBotId = FountainId<typeof slackBotPrefix>;

// There is one bot per workspace, and each bot has its own token
export const slackBots = pgTable("slack_bots", {
  ...defaultColumns(slackBotPrefix),
  botSlackId: varchar("bot_slack_id", { length: 256 }).notNull(),
  botToken: varchar("bot_token", { length: 256 }).notNull(),
  slackWorkspaceId: varchar("slack_workspace_id", { length: 256 })
    .notNull()
    .unique(),
  slackWorkspaceName: varchar("slack_workspace_name", {
    length: 256,
  }).notNull(),
  scopes: varchar("scopes", { length: 256 }).array().notNull(),
});

export const slackBotsRelations = relations(slackBots, ({ many }) => ({
  slackUsers: many(slackUsers),
}));
