import { drizzle } from "../../database";
import { OrganizationId } from "../../database/schema";
import { safeIntents } from "../../database/schema";
import { safes } from "../../safe/database/schema";
import { getTableColumns, eq } from "drizzle-orm";

export const getSafeIntents = async ({
  organizationId,
}: {
  organizationId: OrganizationId;
}) => {
  return drizzle()
    .select({
      ...getTableColumns(safeIntents),
    })
    .from(safeIntents)
    .innerJoin(safes, eq(safeIntents.safeId, safes.id))
    .where(eq(safes.organizationId, organizationId));
};
