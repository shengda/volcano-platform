import type { QueryResolvers } from "./../../../graphql/generated/types.generated";
import { getUserActiveInvitations } from "@fountain/drizzle/src/invitation/database/getInvitation";

export const userPendingInvitations: NonNullable<
  QueryResolvers["userPendingInvitations"]
> = async (_parent, { email }, _ctx) => {
  const rawInvitations = await getUserActiveInvitations(email);

  const invitations = rawInvitations.map((inv) => ({
    ...inv,
    invitedByUser: inv.user,
    role: {
      name: inv.role,
    },
  }));

  return invitations;
};
