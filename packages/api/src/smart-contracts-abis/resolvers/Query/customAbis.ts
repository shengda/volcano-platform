import type { QueryResolvers } from "./../../../graphql/generated/types.generated";
import { drizzle } from "@fountain/drizzle";
import { customAbis as customAbisTable } from "@fountain/drizzle/src/database/schema";
import { assertOrganizationAccess } from "@fountain/drizzle/src/organization/controllers/orgAccess";
import { and, eq } from "drizzle-orm";

export const customAbis: NonNullable<QueryResolvers["customAbis"]> = async (
  _parent,
  { chainId, organizationId },
  { authInfo },
) => {
  if (!authInfo?.user) {
    throw new Error("Unauthorized");
  }

  assertOrganizationAccess(authInfo.user, organizationId);

  const abis = await drizzle().query.customAbis.findMany({
    where: and(
      eq(customAbisTable.chainId, chainId),
      eq(customAbisTable.organizationId, organizationId),
    ),
  });

  return abis;
};
