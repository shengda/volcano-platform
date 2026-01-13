import { drizzle } from "../../database";
import { OrganizationId, organizations } from "../../database/schema";
import { eq } from "drizzle-orm";

export function updateOrg(orgId: OrganizationId, name: string) {
  return drizzle()
    .update(organizations)
    .set({ name })
    .where(eq(organizations.id, orgId));
}
