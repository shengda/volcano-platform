import { mapTemplate } from "../../mapping/mapTemplate";
import type { MutationResolvers } from "./../../../graphql/generated/types.generated";
import { requireNotNullish } from "@fountain/common/src/Undefined";
import { drizzle } from "@fountain/drizzle";
import { templates } from "@fountain/drizzle/src/database/schema";
import { assertOrganizationAccess } from "@fountain/drizzle/src/organization/controllers/orgAccess";

export const createTemplate: NonNullable<
  MutationResolvers["createTemplate"]
> = async (_parent, { input }, { authInfo }) => {
  if (!authInfo?.user) throw new Error("Unauthenticated");

  const { chainId, to, value, data, operation, organizationId, name } = input;

  assertOrganizationAccess(authInfo.user, organizationId);

  const [template] = await drizzle()
    .insert(templates)
    .values({
      chainId,
      to,
      value,
      data,
      operation,
      name,
      organizationId,
      createdBy: authInfo.user.id,
    })
    .returning();

  return mapTemplate({
    template: requireNotNullish(template),
    createdBy: {
      id: authInfo.user.id,
      firstName: authInfo.user.firstName,
      lastName: authInfo.user.lastName,
      email: authInfo.user.email,
      createdAt: authInfo.user.createdAt,
    },
  });
};
