import type { QueryResolvers } from "./../../../graphql/generated/types.generated";
import { getIntentCompletedDetails as getIntentCompletedDetailsSdk } from "@fountain/protocol-sdk/src/indexing/getExecutedAutomationsDetails";

export const getIntentCompletedDetails: NonNullable<
  QueryResolvers["getIntentCompletedDetails"]
> = async (_parent, { input }, { authInfo }) => {
  /* Implement Query.getIntentCompletedDetails resolver logic here */
  if (!authInfo?.user) throw new Error("Unauthorized");

  const details = await getIntentCompletedDetailsSdk({
    chainId: input.chainId,
    intentActionHash: input.safeIntentHash,
  });

  return { initialRemovalStats: details };
};
