import type { QueryResolvers } from "./../../../graphql/generated/types.generated";
import { mapSafe } from "./safe";
import { drizzle } from "@fountain/drizzle";
import { safes as safesTable } from "@fountain/drizzle/src/database/schema";
import { assertOrganizationAccess } from "@fountain/drizzle/src/organization/controllers/orgAccess";
import { and, eq, SQL } from "drizzle-orm";

export const safes: NonNullable<QueryResolvers["safes"]> = async (
  _parent,
  { organizationId, chainId, includeHidden },
  { authInfo },
) => {
  if (!authInfo?.user) throw new Error("Unauthenticated");

  assertOrganizationAccess(authInfo.user, organizationId);

  const conditions: SQL<unknown>[] = [
    eq(safesTable.organizationId, organizationId),
  ];

  // by default includeHidden will be falsey
  if (!includeHidden) {
    conditions.push(eq(safesTable.state, "ACTIVE"));
  }

  if (chainId) {
    conditions.push(eq(safesTable.chainId, chainId));
  }

  const safes = await drizzle().query.safes.findMany({
    where: and(...conditions),
  });

  return safes.map(mapSafe);
};
