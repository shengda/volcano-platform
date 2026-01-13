import { drizzle } from "../../database";
import {
  OrganizationId,
  UserId,
  usersToOrganizations,
} from "../../database/schema";
import { rolesEnum } from "../../database/schema";
import { and, eq } from "drizzle-orm";

export function updateMemberRoleOrg(
  userId: UserId,
  role: (typeof rolesEnum)["enumValues"][number],
  orgId: OrganizationId,
) {
  return drizzle()
    .update(usersToOrganizations)
    .set({ role })
    .where(
      and(
        eq(usersToOrganizations.organizationId, orgId),
        eq(usersToOrganizations.userId, userId),
      ),
    );
}
