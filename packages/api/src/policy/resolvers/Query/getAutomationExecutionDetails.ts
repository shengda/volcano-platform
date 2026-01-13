import type { QueryResolvers } from "./../../../graphql/generated/types.generated";
import { getDetailsFromTxHash } from "@fountain/protocol-sdk/src/indexing/getExecutedAutomationsDetails";
import { TransactionHash } from "@fountain/protocol-sdk/src/types/TransactionHash";

export const getAutomationExecutionDetails: NonNullable<
  QueryResolvers["getAutomationExecutionDetails"]
> = async (_parent, { input }, { authInfo }) => {
  /* Implement Query.getAutomationExecutionDetails resolver logic here */
  if (!authInfo?.user) throw new Error("Unauthorized");

  const details = await getDetailsFromTxHash({
    txHash: TransactionHash.ofStringOrThrow(input.txHash),
    safeAddress: input.safeAddress,
    chainId: input.chainId,
  });

  return details;
};
