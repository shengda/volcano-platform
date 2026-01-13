import type { QueryResolvers } from "./../../../graphql/generated/types.generated";
import { getPendingInvitations } from "@fountain/drizzle/src/invitation/database/getPendingInvitations";

export const pendingInvitations: NonNullable<
  QueryResolvers["pendingInvitations"]
> = async (_parent, { orgId }, _ctx) => {
  const rawInvitations = await getPendingInvitations(orgId);

  const invitations = rawInvitations.map((inv) => ({
    ...inv,
    invitedByUser: inv.user,
    role: {
      name: inv.role,
    },
  }));

  return { invitations };
};
