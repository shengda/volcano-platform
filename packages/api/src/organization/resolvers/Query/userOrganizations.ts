import type { QueryResolvers } from "./../../../graphql/generated/types.generated";
import { getUserOrgs } from "@fountain/drizzle/src/user/database/getUser";

export const userOrganizations: NonNullable<
  QueryResolvers["userOrganizations"]
> = async (_parent, _arg, { authInfo }) => {
  if (!authInfo?.user) throw new Error("Unauthenticated");

  const userOrgs = (await getUserOrgs(authInfo.user.id)).map(
    (r) => r.organization,
  );

  return userOrgs;
};
