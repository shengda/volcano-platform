import { gql } from "graphql-request";

export const ADDED_DELEGATE_TO_GROUP_LOGS = gql`
  query AddedDelegateToGroupLogs($groupId: String!) {
    addedDelegateToGroups(
      where: { groupId: $groupId }
      orderBy: blockNumber
      orderDirection: asc
    ) {
      id
      groupId
      delegate
      blockNumber
      blockTimestamp
      transactionHash
    }
  }
`;

export const REMOVED_DELEGATE_FROM_GROUP_LOGS = gql`
  query RemovedDelegateFromGroupLogs($groupId: String!) {
    removedDelegateFromGroups(
      where: { groupId: $groupId }
      orderBy: blockNumber
      orderDirection: asc
    ) {
      id
      groupId
      delegate
      blockNumber
      blockTimestamp
      transactionHash
    }
  }
`;

export const ADDED_DELEGATE_TO_GROUP_LOGS_BULK = gql`
  query AddedDelegateToGroupLogs($groupIds: [String!]!) {
    addedDelegateToGroups(
      where: { groupId_in: $groupIds }
      orderBy: blockNumber
      orderDirection: asc
    ) {
      id
      groupId
      delegate
      blockNumber
      blockTimestamp
      transactionHash
    }
  }
`;

export const REMOVED_DELEGATE_FROM_GROUP_LOGS_BULK = gql`
  query RemovedDelegateFromGroupLogs($groupIds: [String!]!) {
    removedDelegateFromGroups(
      where: { groupId_in: $groupIds }
      orderBy: blockNumber
      orderDirection: asc
    ) {
      id
      groupId
      delegate
      blockNumber
      blockTimestamp
      transactionHash
    }
  }
`;
