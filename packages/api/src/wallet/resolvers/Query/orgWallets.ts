import { mapWallet } from "../../mapping/mapWallet";
import type { QueryResolvers } from "./../../../graphql/generated/types.generated";
import { isNotNullish } from "@fountain/common/src/Undefined";
import { drizzle } from "@fountain/drizzle/src/database";
import { assertOrganizationAccess } from "@fountain/drizzle/src/organization/controllers/orgAccess";
import { wallets } from "@fountain/drizzle/src/wallet/database/schema";
import { and, eq, inArray } from "drizzle-orm";

export const orgWallets: NonNullable<QueryResolvers["orgWallets"]> = async (
  _parent,
  { input: { organizationId, addresses } },
  { authInfo },
) => {
  if (!authInfo?.user) throw new Error("Unauthenticated");

  assertOrganizationAccess(authInfo.user, organizationId);

  const andConditions = [eq(wallets.organizationId, organizationId)];

  if (isNotNullish(addresses)) {
    if (addresses.length === 0) {
      throw new Error("Addresses field is required to be not empty if set");
    }

    andConditions.push(inArray(wallets.address, addresses));
  }

  const dbWallets = await drizzle().query.wallets.findMany({
    where: and(...andConditions),
    with: {
      contact: true,
    },
  });

  return dbWallets.map((wallet) => {
    return mapWallet(wallet);
  });
};
