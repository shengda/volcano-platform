import type { MutationResolvers } from "./../../../graphql/generated/types.generated";
import { assertOrganizationAccess } from "@fountain/drizzle/src/organization/controllers/orgAccess";
import { updateUserStatus } from "@fountain/drizzle/src/organization/database/updateUserStatus";
import { hasPermission } from "@fountain/drizzle/src/role/controllers/permissions";

export const deactivateMember: NonNullable<
  MutationResolvers["deactivateMember"]
> = async (_parent, { input }, { authInfo }) => {
  if (!authInfo?.user) throw new Error("Unauthenticated");
  const { userId, organizationId } = input;

  const userOrg = assertOrganizationAccess(authInfo.user, organizationId);

  if (!hasPermission(userOrg.role, "ACTIVATE_DEACTIVATE_MEMBER")) {
    throw new Error("Unauthorized");
  }

  await updateUserStatus(organizationId, userId, "DEACTIVATED");

  return userId;
};
