import type { MutationResolvers } from "./../../../graphql/generated/types.generated";
import { assertOrganizationAccess } from "@fountain/drizzle/src/organization/controllers/orgAccess";
import { addWalletToGroup } from "@fountain/drizzle/src/wallet/database/addWalletToGroup";
import { deleteWalletFromGroup } from "@fountain/drizzle/src/wallet/database/deleteWalletFromGroup";
import { getOrgWalletById } from "@fountain/drizzle/src/wallet/database/getWallet";
import { getWalletsOfGroup } from "@fountain/drizzle/src/wallet/database/getWalletGroups";

export const addWalletsToGroup: NonNullable<
  MutationResolvers["addWalletsToGroup"]
> = async (_parent, { input }, { authInfo }) => {
  if (!authInfo?.user) throw new Error("Unauthenticated");

  const { groupId, walletIds, organizationId } = input;

  assertOrganizationAccess(authInfo.user, organizationId);

  const wallets = await getWalletsOfGroup(groupId);
  const walletsMapped = wallets.map((w) => w.walletId);
  for (const wallet of walletIds) {
    if (walletsMapped.includes(wallet)) continue;
    const isWalletFromOrg = await getOrgWalletById(organizationId, wallet);
    if (!isWalletFromOrg)
      throw new Error("Wallet doesn't belong to your organization");
    await addWalletToGroup(groupId, organizationId, wallet);
  }

  for (const wallet of walletsMapped) {
    if (!walletIds.includes(wallet)) {
      await deleteWalletFromGroup(groupId, wallet);
    }
  }

  return groupId;
};
