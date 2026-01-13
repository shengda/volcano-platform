import type { MutationResolvers } from "./../../../graphql/generated/types.generated";
import { getInvitation } from "@fountain/drizzle/src/invitation/database/getInvitation";
import { updateInvitationStatus } from "@fountain/drizzle/src/invitation/database/updateInvitation";
import { registerUserToOrganization } from "@fountain/drizzle/src/user/database/registerUser";

// This entire function has been made idempotently. If for whatever reason at any step there is a
// failure, by calling acceptInvite again it will automatically recover
export const acceptInvite: NonNullable<
  MutationResolvers["acceptInvite"]
> = async (_parent, { input }, { authInfo }) => {
  // The individual must be logged in but not necessarily have registered a user yet.
  if (!authInfo?.userInfo) throw new Error("Unauthenticated");

  const invitation = await getInvitation(input.id, authInfo.userInfo.email);
  if (!invitation) throw new Error("Unauthorized");
  if (invitation.email !== authInfo.userInfo.email)
    throw new Error("Unauthorized");

  const dateTimeNow = new Date();

  const expiry = invitation.expiry;
  // We check if the invitation is not accepted for idempotency. We do not want to throw an error if the user accepted
  // the invite, there was some failure, and when they tried again the date had passed.
  if (invitation.status !== "ACCEPTED" && dateTimeNow > expiry) {
    throw new Error(
      "Expiration has passed to accept this invite. Please ask your administrator to send you a new invitation.",
    );
  }

  // Step 1: Accept the invitation
  await updateInvitationStatus(invitation.id, "ACCEPTED");

  // Step 2: It creates the user if no such user already exists and updates the name
  // Step 3: Add the user to the organization if they have not already been added
  const user = await registerUserToOrganization({
    input,
    invitation,
    userToOrganization: {
      organizationId: invitation.organizationId,
      role: invitation.role,
      userStatus: "ACTIVE",
    },
  });

  return user;
};
