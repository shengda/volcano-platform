import { drizzle } from "../../database";
import { UserId } from "../../database/schema";
import { OrganizationId, organizations, usersToOrganizations } from "./schema";
import { eq, and } from "drizzle-orm";

export function getOrg(id: OrganizationId) {
  return drizzle().query.organizations.findFirst({
    where: eq(organizations.id, id),
  });
}

export function getOrgUsers(id: OrganizationId) {
  return drizzle().query.usersToOrganizations.findMany({
    where: eq(usersToOrganizations.organizationId, id),
    with: {
      user: true,
    },
  });
}

export function getOrgUser(organizationId: OrganizationId, userId: UserId) {
  return drizzle().query.usersToOrganizations.findFirst({
    where: and(
      eq(usersToOrganizations.organizationId, organizationId),
      eq(usersToOrganizations.userId, userId),
    ),
    with: {
      user: true,
    },
  });
}
