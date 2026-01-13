import type { MutationResolvers } from "./../../../graphql/generated/types.generated";
import { assertOrganizationAccess } from "@fountain/drizzle/src/organization/controllers/orgAccess";
import { removeWallet } from "@fountain/drizzle/src/wallet/database/deleteWallet";
import { deleteAllWalletGroups } from "@fountain/drizzle/src/wallet/database/deleteWalletFromGroup";
import { getWallet } from "@fountain/drizzle/src/wallet/database/getWallet";

export const deleteWallet: NonNullable<
  MutationResolvers["deleteWallet"]
> = async (_parent, { input }, { authInfo }) => {
  if (!authInfo?.user) throw new Error("Unauthenticated");

  const { organizationId, walletId } = input;

  assertOrganizationAccess(authInfo.user, organizationId);

  const wallet = await getWallet(walletId);

  if (!wallet) throw new Error("Non existent wallet");

  if (wallet.organizationId !== organizationId) throw new Error("Unauthorized");

  await deleteAllWalletGroups(walletId);
  await removeWallet(walletId);

  return walletId;
};
