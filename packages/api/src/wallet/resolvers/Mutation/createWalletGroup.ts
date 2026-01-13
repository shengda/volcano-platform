import type { MutationResolvers } from "./../../../graphql/generated/types.generated";
import { assertOrganizationAccess } from "@fountain/drizzle/src/organization/controllers/orgAccess";
import { createGroup } from "@fountain/drizzle/src/wallet/database/createWalletGroup";

export const createWalletGroup: NonNullable<
  MutationResolvers["createWalletGroup"]
> = async (_parent, { input }, { authInfo }) => {
  if (!authInfo?.user) throw new Error("Unauthenticated");

  const { name, organizationId, walletIds } = input;

  assertOrganizationAccess(authInfo.user, organizationId);

  const createdGroup = await createGroup(organizationId, name, walletIds);

  return createdGroup.id;
};
