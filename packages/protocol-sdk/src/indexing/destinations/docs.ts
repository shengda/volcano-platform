import { gql } from "graphql-request";

export const DESTINATION_ADDED_LOGS = gql`
  query DestinationAddedLogs($groupId: String!, $tokenAddress: String!) {
    destinationAddeds(
      where: { groupId: $groupId, token: $tokenAddress }
      orderBy: blockNumber
      orderDirection: asc
    ) {
      id
      groupId
      token
      destination
      blockNumber
      blockTimestamp
      transactionHash
    }
  }
`;

export const DESTINATION_REMOVED_LOGS = gql`
  query DestinationRemovedLogs($groupId: String!, $tokenAddress: String!) {
    destinationRemoveds(
      where: { groupId: $groupId, token: $tokenAddress }
      orderBy: blockNumber
      orderDirection: asc
    ) {
      id
      groupId
      token
      destination
      blockNumber
      blockTimestamp
      transactionHash
    }
  }
`;

export const DESTINATION_ADDED_LOGS_BULK = gql`
  query DestinationAddedLogs(
    $groupIds: [String!]!
    $tokenAddresses: [String!]!
  ) {
    destinationAddeds(
      where: { groupId_in: $groupIds, token_in: $tokenAddresses }
      orderBy: blockNumber
      orderDirection: asc
    ) {
      id
      groupId
      token
      destination
      blockNumber
      blockTimestamp
      transactionHash
    }
  }
`;

export const DESTINATION_REMOVED_LOGS_BULK = gql`
  query DestinationRemovedLogs(
    $groupIds: [String!]!
    $tokenAddresses: [String!]!
  ) {
    destinationRemoveds(
      where: { groupId_in: $groupIds, token_in: $tokenAddresses }
      orderBy: blockNumber
      orderDirection: asc
    ) {
      id
      groupId
      token
      destination
      blockNumber
      blockTimestamp
      transactionHash
    }
  }
`;
