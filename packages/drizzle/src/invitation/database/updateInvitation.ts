import { drizzle } from "../../database";
import { InvitationId, invitations } from "../../database/schema";
import { eq } from "drizzle-orm";

export type InvitationStatus = typeof invitations.$inferSelect.status;

export function updateInvitationStatus(
  id: InvitationId,
  status: InvitationStatus,
) {
  return drizzle().transaction(async (tx) => {
    const [updatedInvitation] = await tx
      .update(invitations)
      .set({
        status: status,
      })
      .where(eq(invitations.id, id))
      .returning();
    return updatedInvitation;
  });
}
