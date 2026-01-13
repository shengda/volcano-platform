import type { MutationResolvers } from "./../../../graphql/generated/types.generated";
import { deleteInvitation } from "@fountain/drizzle/src/invitation/database/deleteInvitation";
import { getInvitationById } from "@fountain/drizzle/src/invitation/database/getInvitation";
import { assertOrganizationAccess } from "@fountain/drizzle/src/organization/controllers/orgAccess";
import { hasPermission } from "@fountain/drizzle/src/role/controllers/permissions";

export const deleteInvite: NonNullable<
  MutationResolvers["deleteInvite"]
> = async (_parent, { id }, { authInfo }) => {
  if (!authInfo?.user) {
    throw new Error("Unauthenticated");
  }

  const invitationOpt = await getInvitationById(id);
  // This keeps the operation idempotent. For example if a client calls this by mistake twice it won't error.
  if (!invitationOpt) {
    return id;
  }

  const userOrg = assertOrganizationAccess(
    authInfo.user,
    invitationOpt.organizationId,
  );

  if (!hasPermission(userOrg.role, "INVITE_USER")) {
    throw new Error("Unauthorized");
  }

  await deleteInvitation(id);
  return id;
};
