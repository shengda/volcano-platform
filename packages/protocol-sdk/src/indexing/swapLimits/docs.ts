import { gql } from "graphql-request";

const SWAP_LIMITS_SET_FIELDS = gql`
  fragment SwapLimitsSetFields on SwapLimitsSet {
    id
    groupId
    inputToken
    limitHash
    limits
    blockNumber
    blockTimestamp
    transactionHash
  }
`;

export const SWAP_LIMITS_SET_LOGS = gql`
  query SwapLimitsSetLogs($groupId: String!) {
    swapLimitsSets(
      where: { groupId: $groupId }
      orderBy: blockNumber
      orderDirection: asc
    ) {
      ...SwapLimitsSetFields
    }
  }
  ${SWAP_LIMITS_SET_FIELDS}
`;

export const SWAP_LIMITS_SET_LOGS_WITH_TO_BLOCK = gql`
  query SwapLimitsSetLogsWithToBlock($groupId: String!, $toBlock: Int!) {
    swapLimitsSets(
      where: { groupId: $groupId }
      orderBy: blockNumber
      orderDirection: asc
      block: { number: $toBlock }
    ) {
      ...SwapLimitsSetFields
    }
  }
  ${SWAP_LIMITS_SET_FIELDS}
`;

export const SWAP_LIMITS_SET_LOGS_BULK = gql`
  query SwapLimitsSetLogs($groupIds: [String!]) {
    swapLimitsSets(
      where: { groupId_in: $groupIds }
      orderBy: blockNumber
      orderDirection: asc
    ) {
      ...SwapLimitsSetFields
    }
  }
  ${SWAP_LIMITS_SET_FIELDS}
`;
