import type { QueryResolvers } from "./../../../graphql/generated/types.generated";
import { assertOrganizationAccess } from "@fountain/drizzle/src/organization/controllers/orgAccess";
import { getOrg } from "@fountain/drizzle/src/organization/database/getOrg";

export const organization: NonNullable<QueryResolvers["organization"]> = async (
  _parent,
  { id },
  { authInfo },
) => {
  if (!authInfo?.user) throw new Error("Unauthenticated");

  assertOrganizationAccess(authInfo.user, id);

  const org = await getOrg(id);

  if (!org) throw new Error("Organization not found");

  return org;
};
