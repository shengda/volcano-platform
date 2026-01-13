import { drizzle } from "../../database";
import {
  OrganizationId,
  WalletId,
  walletGroups,
  walletsToGroups,
} from "../../database/schema";
import { getOrgWalletById } from "./getWallet";

export async function createGroup(
  organizationId: OrganizationId,
  name: string,
  wallets: WalletId[],
) {
  return drizzle().transaction(async (tx) => {
    const [group] = await tx
      .insert(walletGroups)
      .values({
        name: name,
        organizationId,
      })
      .returning();
    if (!group) {
      throw new Error("Group not created");
    }

    for (const wallet of wallets) {
      const isWalletFromOrg = await getOrgWalletById(organizationId, wallet);
      if (!isWalletFromOrg)
        throw new Error("Wallet doesn't belong to your organization");
      await tx.insert(walletsToGroups).values({
        organizationId: organizationId,
        walletId: wallet,
        groupId: group.id,
      });
    }

    return group;
  });
}
