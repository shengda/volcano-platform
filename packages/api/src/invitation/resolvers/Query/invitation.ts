import type {
  Invitation,
  QueryResolvers,
  Role,
} from "./../../../graphql/generated/types.generated";
import { getInvitationById } from "@fountain/drizzle/src/invitation/database/getInvitation";
import { getOrg } from "@fountain/drizzle/src/organization/database/getOrg";
import { getUser } from "@fountain/drizzle/src/user/database/getUser";

export const invitation: NonNullable<QueryResolvers["invitation"]> = async (
  _parent,
  { id },
  _ctx,
) => {
  const invitationOpt = await getInvitationById(id);
  if (!invitationOpt) {
    throw new Error("Invalid invitation code");
  }

  const invitedByUser = await getUser(invitationOpt.invitedByUserId);

  if (!invitedByUser) {
    throw new Error(
      "User who invited you no longer exists. Thus this invite is now invalid",
    );
  }

  const organization = await getOrg(invitationOpt.organizationId);
  if (!organization) {
    throw new Error(
      "Organization no longer exists. Thus this invite is now invalid",
    );
  }

  const role: Role = {
    name: invitationOpt.role,
  };

  const gqlInvitation: Invitation = {
    ...invitationOpt,
    invitedByUser,
    organization,
    role,
  };

  return gqlInvitation;
};
