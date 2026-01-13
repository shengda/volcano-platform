import { drizzle } from "../../database";
import { InvitationId, invitations } from "../../database/schema";
import { eq } from "drizzle-orm";

export function deleteInvitation(id: InvitationId) {
  return drizzle().delete(invitations).where(eq(invitations.id, id));
}
