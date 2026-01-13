import { drizzle } from "../../database";
import { InvitationId, invitations } from "../../database/schema";
import { Email } from "@fountain/common/src/Email";
import { eq, and } from "drizzle-orm";

export function getInvitation(id: InvitationId, email: Email) {
  return drizzle().query.invitations.findFirst({
    where: and(eq(invitations.id, id), eq(invitations.email, email)),
  });
}

export function getInvitationById(id: InvitationId) {
  return drizzle().query.invitations.findFirst({
    where: and(eq(invitations.id, id)),
  });
}

export function getUserActiveInvitations(email: Email) {
  return drizzle().query.invitations.findMany({
    where: and(eq(invitations.email, email), eq(invitations.status, "PENDING")),
    with: {
      user: true,
      organization: true,
    },
  });
}
