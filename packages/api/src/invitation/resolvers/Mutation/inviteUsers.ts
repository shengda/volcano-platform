import type {
  Invitation as GqlInvitation,
  MutationResolvers,
  Role,
  RoleType,
} from "./../../../graphql/generated/types.generated";
import {
  Invitation,
  createInvitation,
} from "@fountain/drizzle/src/invitation/database/createInvitation";
import { getExpirationDate } from "@fountain/drizzle/src/invitation/database/resendInvitation";
import { sendOrgInvitationEmail } from "@fountain/drizzle/src/invitation/email";
import { assertOrganizationAccess } from "@fountain/drizzle/src/organization/controllers/orgAccess";
import { getOrg } from "@fountain/drizzle/src/organization/database/getOrg";
import { hasPermission } from "@fountain/drizzle/src/role/controllers/permissions";

export const inviteUsers: NonNullable<
  MutationResolvers["inviteUsers"]
> = async (_parent, { input, organizationId }, { authInfo }) => {
  if (!authInfo?.user) throw new Error("Unauthenticated");
  const userOrg = assertOrganizationAccess(authInfo.user, organizationId);

  // @TODO: We need a better way to handle this on the graphql layer itself for mutations
  if (!hasPermission(userOrg.role, "INVITE_USER")) {
    throw new Error("Unauthorized");
  }

  const organizationInfo = await getOrg(userOrg?.organizationId);

  if (!organizationInfo) {
    throw new Error("Unauthorized");
  }

  const expiration = getExpirationDate();

  const invitations: GqlInvitation[] = [];
  for (const inviteUserInput of input) {
    const invitation: Invitation = {
      email: inviteUserInput.email,
      firstName: inviteUserInput.firstName,
      lastName: inviteUserInput.lastName,
      role: inviteUserInput.role as RoleType,
      status: "PENDING",
      organizationId: organizationId,
      invitedByUserId: authInfo.user.id,
      expiry: expiration,
    };
    const createdInvitation = await createInvitation(invitation);
    const role: Role = {
      name: inviteUserInput.role as RoleType,
    };

    if (createdInvitation) {
      await sendOrgInvitationEmail({
        organizationName: organizationInfo.name,
        toEmail: invitation.email,
        id: createdInvitation!.id,
        invitedBy: {
          name: `${authInfo.user.firstName} ${authInfo.user.lastName}`,
          email: authInfo.user.email,
        },
      });
      const invitationDetails: GqlInvitation = {
        ...createdInvitation,
        invitedByUser: authInfo.user,
        organization: organizationInfo,
        role: role,
      };
      invitations.push(invitationDetails);
    }
  }
  return invitations;
};
