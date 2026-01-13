import { graphql } from "../../gql";
import { GetIntentCompletedQuery } from "../../gql/generated/graphql";
import { useQuery } from "@apollo/client";
import { Address } from "@fountain/protocol-sdk/src/types/Address";
import { ChainId } from "@fountain/protocol-sdk/src/types/ChainId";

export const GET_EXECUTION_DOC = graphql(`
  query GetExecution(
    $txHash: String!
    $safeAddress: Address!
    $chainId: ChainId!
  ) {
    getAutomationExecutionDetails(
      input: { txHash: $txHash, safeAddress: $safeAddress, chainId: $chainId }
    ) {
      ...AutomationExecutionDetails
    }
  }
`);
export const GET_INTENT_COMPLETED_DOC = graphql(`
  query GetIntentCompleted($safeIntentHash: String!, $chainId: ChainId!) {
    getIntentCompletedDetails(
      input: { safeIntentHash: $safeIntentHash, chainId: $chainId }
    ) {
      initialRemovalStats {
        ...AutomationExecutionDetails
      }
      twapExecutionStats {
        ...AutomationExecutionDetails
      }
    }
  }
`);

export const useGetAutomationExecutedDetails = ({
  txHash,
  safeAddress,
  chainId,
}: {
  txHash: string;
  safeAddress: string;
  chainId: ChainId | undefined;
}) => {
  const { data: details, ...rest } = useQuery(GET_EXECUTION_DOC, {
    variables: {
      txHash,
      safeAddress: Address.ofStringOrThrow(safeAddress),
      chainId: chainId!,
    },
    skip: !txHash || !safeAddress || chainId === undefined,
  });
  return { details, ...rest };
};

export const useGetIntentCompletedDetails = ({
  safeIntentHash,
  chainId,
  forceSkip,
}: {
  safeIntentHash: string | undefined;
  chainId: ChainId | undefined;
  forceSkip?: boolean;
}) => {
  const { data, ...rest } = useQuery(GET_INTENT_COMPLETED_DOC, {
    variables: {
      safeIntentHash: safeIntentHash!,
      chainId: chainId!,
    },
    skip: !safeIntentHash || chainId === undefined || forceSkip,
  });
  return {
    executionDetails:
      data?.getIntentCompletedDetails as GetIntentCompletedQuery["getIntentCompletedDetails"],
    ...rest,
  };
};
