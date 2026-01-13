import { drizzle } from "../../database";
import { OrganizationId } from "../../database/schema";
import { safes } from "./schema";
import { Address } from "@fountain/protocol-sdk/src/types/Address";
import { and, eq, ilike } from "drizzle-orm";

export const getSafeByAddress = async (
  address: Address,
  orgId: OrganizationId,
) => {
  return drizzle().query.safes.findFirst({
    // ilike for case-insensitive matching
    where: and(ilike(safes.address, address), eq(safes.organizationId, orgId)),
  });
};
