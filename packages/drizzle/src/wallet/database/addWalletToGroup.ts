import { drizzle } from "../../database";
import { OrganizationId } from "../../database/schema";
import { WalletGroupId, WalletId, walletsToGroups } from "./schema";

export async function addWalletToGroup(
  groupId: WalletGroupId,
  organizationId: OrganizationId,
  walletId: WalletId,
) {
  return await drizzle().insert(walletsToGroups).values({
    groupId,
    organizationId,
    walletId,
  });
}
