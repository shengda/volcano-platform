import { drizzle } from "../../database";
import {
  UserId,
  users,
  contacts,
  wallets,
  OrganizationId,
} from "../../database/schema";
import { slackUsers, slackBots } from "./schema";
import { Address } from "@fountain/protocol-sdk/src/types/Address";
import { eq, and, getTableColumns } from "drizzle-orm";
import { inArray } from "drizzle-orm";

export async function getSlackAuthByUserId(userId: UserId) {
  const result = await drizzle()
    .select({
      botId: slackBots.id,
      slackUserId: slackUsers.slackUserId,
      botToken: slackBots.botToken,
    })
    .from(slackUsers)
    .where(eq(slackUsers.userId, userId))
    .innerJoin(slackBots, eq(slackUsers.botId, slackBots.id))
    .limit(1);

  return result?.[0];
}

export async function getSlackAuthsByWalletAddresses(
  addresses: Address[],
  organizationId: OrganizationId,
) {
  const result = await drizzle()
    .selectDistinct({
      ...getTableColumns(slackUsers),
      ...getTableColumns(slackBots),
    })
    .from(slackUsers)
    .innerJoin(slackBots, eq(slackUsers.botId, slackBots.id))
    .leftJoin(users, eq(slackUsers.userId, users.id))
    .leftJoin(contacts, eq(users.id, contacts.userId))
    .leftJoin(wallets, eq(contacts.id, wallets.contactId))
    .where(
      and(
        inArray(wallets.address, addresses),
        eq(wallets.organizationId, organizationId),
      ),
    );

  return result;
}
