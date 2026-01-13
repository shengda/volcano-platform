import type { MutationResolvers } from "./../../../graphql/generated/types.generated";
import { assertOrganizationAccess } from "@fountain/drizzle/src/organization/controllers/orgAccess";
import { updateMemberRoleOrg } from "@fountain/drizzle/src/organization/database/updateMemberRoleOrg";
import { hasPermission } from "@fountain/drizzle/src/role/controllers/permissions";
import { getUser } from "@fountain/drizzle/src/user/database/getUser";

export const updateMemberRole: NonNullable<
  MutationResolvers["updateMemberRole"]
> = async (_parent, { input }, { authInfo }) => {
  if (!authInfo?.user) throw new Error("Unauthenticated");
  const { userId, organizationId, roleId } = input;

  const userOrg = assertOrganizationAccess(authInfo.user, organizationId);

  if (!hasPermission(userOrg.role, "UPDATE_MEMBER_ROLE")) {
    throw new Error("Unauthorized");
  }

  const userToUpdate = await getUser(userId);
  const userInOrg = assertOrganizationAccess(userToUpdate!, organizationId);

  if (userInOrg.role === "ADMIN") throw new Error("Unauthorized");

  await updateMemberRoleOrg(userId, roleId, organizationId);

  return userId;
};
