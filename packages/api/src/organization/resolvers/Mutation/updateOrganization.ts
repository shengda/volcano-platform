import type { MutationResolvers } from "./../../../graphql/generated/types.generated";
import { updateOrg } from "@fountain/drizzle/src/organization/database/updateOrg";

export const updateOrganization: NonNullable<
  MutationResolvers["updateOrganization"]
> = async (_parent, { input }, { authInfo }) => {
  if (!authInfo?.user) throw new Error("Unauthenticated");

  await updateOrg(input.orgId, input.name);

  return input.orgId;
};
