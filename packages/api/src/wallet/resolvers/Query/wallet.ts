import { mapWallet } from "../../mapping/mapWallet";
import type { QueryResolvers } from "./../../../graphql/generated/types.generated";
import { assertOrganizationAccess } from "@fountain/drizzle/src/organization/controllers/orgAccess";
import { getWallet } from "@fountain/drizzle/src/wallet/database/getWallet";

export const wallet: NonNullable<QueryResolvers["wallet"]> = async (
  _parent,
  { id },
  { authInfo },
) => {
  if (!authInfo?.user) throw new Error("Unauthenticated");

  const dbWallet = await getWallet(id);
  if (!dbWallet) throw new Error("Wallet not found");

  assertOrganizationAccess(authInfo.user, dbWallet.organizationId);

  return mapWallet(dbWallet);
};
