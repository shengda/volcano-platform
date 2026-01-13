import { gql } from "graphql-request";

export const DELEGATE_TX_EXECUTION_LOGS = gql`
  query DelegateTxExecutionLogs($safeAddress: Bytes!, $delegateTxHash: Bytes!) {
    delegateTxExecutionSuccesses(
      where: { safe: $safeAddress, delegateTxHash: $delegateTxHash }
      orderBy: blockNumber
      orderDirection: desc
      first: 1
    ) {
      id
      safe
      delegate
      delegateTxHash
      blockNumber
      blockTimestamp
      transactionHash
    }
    delegateTxExecutionFailures(
      where: { safe: $safeAddress, delegateTxHash: $delegateTxHash }
      orderBy: blockNumber
      orderDirection: desc
      first: 1
    ) {
      id
      safe
      delegate
      delegateTxHash
      blockNumber
      blockTimestamp
      transactionHash
    }
  }
`;
