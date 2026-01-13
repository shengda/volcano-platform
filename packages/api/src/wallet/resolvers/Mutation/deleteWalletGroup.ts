import type { MutationResolvers } from "./../../../graphql/generated/types.generated";
import { assertOrganizationAccess } from "@fountain/drizzle/src/organization/controllers/orgAccess";
import {
  removeAllWalletsFromGroup,
  removeWalletGroup,
} from "@fountain/drizzle/src/wallet/database/deleteWalletFromGroup";

export const deleteWalletGroup: NonNullable<
  MutationResolvers["deleteWalletGroup"]
> = async (_parent, { input }, { authInfo }) => {
  if (!authInfo?.user) throw new Error("Unauthenticated");

  const { organizationId, groupId } = input;

  assertOrganizationAccess(authInfo.user, organizationId);

  await removeAllWalletsFromGroup(groupId);
  await removeWalletGroup(groupId);

  return groupId;
};
