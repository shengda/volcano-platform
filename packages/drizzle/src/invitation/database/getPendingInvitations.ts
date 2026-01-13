import { drizzle } from "../../database";
import { OrganizationId, invitations } from "../../database/schema";
import { eq, and } from "drizzle-orm";

export function getPendingInvitations(orgId: OrganizationId) {
  return drizzle().query.invitations.findMany({
    where: and(
      eq(invitations.organizationId, orgId),
      eq(invitations.status, "PENDING"),
    ),
    with: {
      user: true,
      organization: true,
    },
  });
}
