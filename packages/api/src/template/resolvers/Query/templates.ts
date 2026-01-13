import { mapTemplate } from "../../mapping/mapTemplate";
import type { QueryResolvers } from "./../../../graphql/generated/types.generated";
import { drizzle } from "@fountain/drizzle";
import { users } from "@fountain/drizzle/src/database/schema";
import { templates as templatesTable } from "@fountain/drizzle/src/database/schema";
import { assertOrganizationAccess } from "@fountain/drizzle/src/organization/controllers/orgAccess";
import { eq } from "drizzle-orm";

export const templates: NonNullable<QueryResolvers["templates"]> = async (
  _parent,
  { organizationId },
  { authInfo },
) => {
  if (!authInfo?.user) throw new Error("Unauthenticated");
  assertOrganizationAccess(authInfo.user, organizationId);

  const templates = await drizzle()
    .select()
    .from(templatesTable)
    .innerJoin(users, eq(users.id, templatesTable.createdBy))
    .where(eq(templatesTable.organizationId, organizationId));

  return templates.map((template) =>
    mapTemplate({
      template: template.templates,
      createdBy: template.users,
    }),
  );
};
