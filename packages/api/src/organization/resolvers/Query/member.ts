import type { QueryResolvers } from "./../../../graphql/generated/types.generated";
import { assertOrganizationAccess } from "@fountain/drizzle/src/organization/controllers/orgAccess";
import { getOrgUser } from "@fountain/drizzle/src/organization/database/getOrg";

export const member: NonNullable<QueryResolvers["member"]> = async (
  _parent,
  { organizationId, userId },
  { authInfo },
) => {
  if (!authInfo?.user) throw new Error("Unauthenticated");

  assertOrganizationAccess(authInfo.user, organizationId);

  const dbUser = await getOrgUser(organizationId, userId);

  if (!dbUser) throw new Error("User not found");

  return {
    role: {
      name: dbUser.role,
    },
    user: dbUser.user,
    joinedAt: dbUser.createdAt,
    status: dbUser.userStatus,
  };
};
