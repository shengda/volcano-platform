import { drizzle } from "../../database";
import { InvitationId, invitations } from "../../database/schema";
import { eq } from "drizzle-orm";

export const getExpirationDate = (): Date => {
  const currentDate = new Date();
  const expirationDuration = 48 * 60 * 60 * 1000; // 48 hours in milliseconds
  return new Date(currentDate.getTime() + expirationDuration);
};

export function resendInvitation(id: InvitationId) {
  return drizzle()
    .update(invitations)
    .set({ expiry: getExpirationDate() })
    .where(eq(invitations.id, id));
}
