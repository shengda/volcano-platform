import type { MutationResolvers } from "./../../../graphql/generated/types.generated";
import { getInvitationById } from "@fountain/drizzle/src/invitation/database/getInvitation";
import { resendInvitation } from "@fountain/drizzle/src/invitation/database/resendInvitation";
import { sendOrgInvitationEmail } from "@fountain/drizzle/src/invitation/email";
import { assertOrganizationAccess } from "@fountain/drizzle/src/organization/controllers/orgAccess";
import { getOrg } from "@fountain/drizzle/src/organization/database/getOrg";

export const resendInvite: NonNullable<
  MutationResolvers["resendInvite"]
> = async (_parent, { id }, { authInfo }) => {
  if (!authInfo?.user) throw new Error("Unauthenticated");

  const invitationOpt = await getInvitationById(id);

  if (!invitationOpt) {
    throw new Error("Invitation not found");
  }

  const userOrg = assertOrganizationAccess(
    authInfo.user,
    invitationOpt.organizationId,
  );

  const organizationInfo = await getOrg(userOrg.organizationId);

  if (!organizationInfo) {
    throw new Error("Unauthorized");
  }

  await resendInvitation(id);

  await sendOrgInvitationEmail({
    organizationName: organizationInfo.name,
    toEmail: invitationOpt.email,
    id: id,
    invitedBy: {
      name: `${authInfo.user.firstName} ${authInfo.user.lastName}`,
      email: authInfo.user.email,
    },
  });

  return id;
};
