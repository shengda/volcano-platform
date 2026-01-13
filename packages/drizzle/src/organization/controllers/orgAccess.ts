import { OrganizationId, rolesEnum } from "../../database/schema";

export function assertOrganizationAccess(
  user: {
    usersToOrganizations: {
      organizationId: OrganizationId;
      userStatus: "ACTIVE" | "DEACTIVATED";
      role: (typeof rolesEnum)["enumValues"][number];
    }[];
  },
  organizationId: string,
) {
  const userOrg = user.usersToOrganizations.find(
    (r) => r.organizationId === organizationId,
  );

  if (!userOrg || userOrg.userStatus === "DEACTIVATED") {
    throw new Error("Unauthorized");
  }

  return userOrg;
}
