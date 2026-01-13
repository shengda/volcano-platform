import type { MutationResolvers } from "./../../../graphql/generated/types.generated";
import { assertOrganizationAccess } from "@fountain/drizzle/src/organization/controllers/orgAccess";
import { editWalletGroup } from "@fountain/drizzle/src/wallet/database/updateGroup";

export const updateWalletGroup: NonNullable<
  MutationResolvers["updateWalletGroup"]
> = async (_parent, { input }, { authInfo }) => {
  if (!authInfo?.user) throw new Error("Unauthenticated");

  const { organizationId, groupId, name } = input;

  assertOrganizationAccess(authInfo.user, organizationId);

  await editWalletGroup(name, groupId);

  return groupId;
};
