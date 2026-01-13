import type { MutationResolvers } from "./../../../graphql/generated/types.generated";
import { createOrg } from "@fountain/drizzle/src/organization/database/createOrg";

export const createOrganization: NonNullable<
  MutationResolvers["createOrganization"]
> = async (_parent, { name }, { authInfo }) => {
  if (!authInfo?.user) throw new Error("Unauthenticated");

  return await createOrg({ name }, authInfo.user);
};
