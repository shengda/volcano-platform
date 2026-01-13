import type { MutationResolvers } from "../../../graphql/generated/types.generated";
import { getInvitation } from "@fountain/drizzle/src/invitation/database/getInvitation";
import { updateInvitationStatus } from "@fountain/drizzle/src/invitation/database/updateInvitation";

export const rejectInvite: NonNullable<
  MutationResolvers["rejectInvite"]
> = async (_parent, { id }, { authInfo }) => {
  // The individual must be logged in but not necessarily have registered a user yet.
  if (!authInfo?.userInfo) throw new Error("Unauthenticated");

  const invitation = await getInvitation(id, authInfo.userInfo.email);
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

  // Reject the invitation
  await updateInvitationStatus(invitation.id, "REJECTED");

  return id;
};
