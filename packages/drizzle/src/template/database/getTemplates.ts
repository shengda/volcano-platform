import { drizzle } from "../../database";
import { OrganizationId } from "../../organization/database/schema";
import { templates, TemplateId } from "./schema";
import { eq } from "drizzle-orm";

export const getTemplateById = async (id: TemplateId) => {
  const [template] = await drizzle()
    .select()
    .from(templates)
    .where(eq(templates.id, id))
    .limit(1);
  return template;
};

export const getTemplatesByOrgId = async (orgId: OrganizationId) => {
  return await drizzle()
    .select()
    .from(templates)
    .where(eq(templates.organizationId, orgId));
};
