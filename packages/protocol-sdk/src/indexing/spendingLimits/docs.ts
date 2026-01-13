import { gql } from "graphql-request";

export const SPENDING_LIMITS_SET_LOGS = gql`
  query SpendingLimitsSetLogs($groupId: String!) {
    spendingLimitsSets(
      where: { groupId: $groupId }
      orderBy: blockNumber
      orderDirection: asc
    ) {
      id
      groupId
      token
      limits
      limitHash
      blockNumber
      blockTimestamp
      transactionHash
    }
  }
`;

export const SPENDING_LIMITS_SET_LOGS_BULK = gql`
  query SpendingLimitsSetLogs($groupIds: [String!]!) {
    spendingLimitsSets(
      where: { groupId_in: $groupIds }
      orderBy: blockNumber
      orderDirection: asc
    ) {
      id
      groupId
      token
      limits
      limitHash
      blockNumber
      blockTimestamp
      transactionHash
    }
  }
`;
