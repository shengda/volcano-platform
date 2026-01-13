import { drizzle } from "../../database";
import { invitations } from "../../database/schema";

export type Invitation = typeof invitations.$inferInsert;

export function createInvitation(invitation: Invitation) {
  return drizzle().transaction(async (tx) => {
    const [createdInvitation] = await tx
      .insert(invitations)
      .values({
        firstName: invitation.firstName,
        lastName: invitation.lastName,
        email: invitation.email,
        organizationId: invitation.organizationId,
        status: invitation.status,
        invitedByUserId: invitation.invitedByUserId,
        role: invitation.role,
        expiry: invitation.expiry,
      })
      .returning();

    return createdInvitation;
  });
}
