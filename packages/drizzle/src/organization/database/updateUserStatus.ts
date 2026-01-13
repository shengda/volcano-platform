import { drizzle } from "../../database";
import {
  OrganizationId,
  UserId,
  usersToOrganizations,
} from "../../database/schema";
import { and, eq } from "drizzle-orm";

export function updateUserStatus(
  orgId: OrganizationId,
  userId: UserId,
  userStatus: "ACTIVE" | "DEACTIVATED",
) {
  return drizzle()
    .update(usersToOrganizations)
    .set({ userStatus })
    .where(
      and(
        eq(usersToOrganizations.organizationId, orgId),
        eq(usersToOrganizations.userId, userId),
      ),
    );
}
