import { drizzle } from "../../database";
import { safes } from "./schema";
import { Address } from "@fountain/protocol-sdk/src/types/Address";
import { ChainId } from "@fountain/protocol-sdk/src/types/ChainId";
import { eq, and } from "drizzle-orm";

export const getSafeOrganizationId = async (
  safeAddress: Address,
  chainId: ChainId,
) => {
  const queryResult = await drizzle()
    .query.safes.findFirst({
      columns: { organizationId: true },
      where: and(eq(safes.address, safeAddress), eq(safes.chainId, chainId)),
    })
    .execute();

  return queryResult?.organizationId;
};
