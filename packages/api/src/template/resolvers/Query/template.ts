import { mapTemplate } from "../../mapping/mapTemplate";
import type { QueryResolvers } from "./../../../graphql/generated/types.generated";
import { requireNotNullish } from "@fountain/common/src/Undefined";
import { drizzle } from "@fountain/drizzle";
import { templates } from "@fountain/drizzle/src/database/schema";
import { assertOrganizationAccess } from "@fountain/drizzle/src/organization/controllers/orgAccess";
import { and, eq } from "drizzle-orm";

export const template: NonNullable<QueryResolvers["template"]> = async (
  _parent,
  { input },
  { authInfo },
) => {
  if (!authInfo?.user) throw new Error("Unauthenticated");

  const { templateId, organizationId } = input;

  assertOrganizationAccess(authInfo.user, organizationId);

  const [template] = await drizzle()
    .select()
    .from(templates)
    .where(
      and(
        eq(templates.organizationId, organizationId),
        eq(templates.id, templateId),
      ),
    );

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
