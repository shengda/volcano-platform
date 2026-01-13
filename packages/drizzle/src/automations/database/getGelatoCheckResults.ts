import { drizzle } from "../../database";
import { gelatoCheckResults } from "./schema";
import { Address } from "@fountain/protocol-sdk/src/types/Address";
import { ChainId } from "@fountain/protocol-sdk/src/types/ChainId";
import { TransactionHash } from "@fountain/protocol-sdk/src/types/TransactionHash";
import { eq, and, SQL } from "drizzle-orm";

export const getGelatoCheckResults = async ({
  chainId,
  taskId,
  safeAddress,
}: {
  chainId: ChainId;
  taskId: TransactionHash;
  safeAddress?: Address;
}) => {
  const conditions: SQL<unknown>[] = [];
  if (taskId) {
    conditions.push(eq(gelatoCheckResults.taskId, taskId));
  }
  if (chainId) {
    conditions.push(eq(gelatoCheckResults.chainId, chainId));
  }
  if (safeAddress) {
    conditions.push(eq(gelatoCheckResults.safeAddress, safeAddress));
  }
  const result = await drizzle()
    .select()
    .from(gelatoCheckResults)
    .where(and(...conditions));
  if (!result) {
    throw new Error("Error inserting gelato check result");
  }
  return result;
};
