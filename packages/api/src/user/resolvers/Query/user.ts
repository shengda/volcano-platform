import type { QueryResolvers } from "./../../../graphql/generated/types.generated";
import { getUser } from "@fountain/drizzle/src/user/database/getUser";

export const user: NonNullable<QueryResolvers["user"]> = async (
  _parent,
  { id },
  { authInfo },
) => {
  // Login
  if (!id) {
    if (!authInfo?.userInfo) throw new Error("Unauthenticated");
    return authInfo?.user;
  }
  // Lookup
  if (!authInfo?.user) throw new Error("Unauthenticated");

  const dbUser = await getUser(id);
  if (!dbUser) throw new Error("User not found");

  const userOrgs = authInfo.user.usersToOrganizations.map(
    (r) => r.organizationId,
  );
  const dbUserOrgs = dbUser.usersToOrganizations.map((r) => r.organizationId);
  if (!userOrgs.some((org) => dbUserOrgs.includes(org)))
    throw new Error("Unauthorized");

  return dbUser;
};
