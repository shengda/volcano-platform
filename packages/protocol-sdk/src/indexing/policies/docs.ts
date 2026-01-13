import { gql } from "graphql-request";

const ACCESS_LIST_SET_FIELDS = gql`
  fragment AccessListSetFields on AccessListSet {
    id
    groupId
    target
    accesslistHash
    blockNumber
    functionAccesses
    blockTimestamp
    transactionHash
  }
`;

export const ACCESS_LIST_SET_LOGS = gql`
  query AccessListSetLogs($groupId: String!) {
    accessListSets(
      where: { groupId: $groupId }
      first: 500
      orderBy: blockNumber
      orderDirection: asc
    ) {
      ...AccessListSetFields
    }
  }
  ${ACCESS_LIST_SET_FIELDS}
`;

export const ACCESS_LIST_SET_LOGS_WITH_TO_BLOCK = gql`
  query AccessListSetLogsWithToBlock($groupId: String!, $toBlock: BigInt!) {
    accessListSets(
      where: { groupId: $groupId, blockNumber_lte: $toBlock }
      first: 500
      orderBy: blockNumber
      orderDirection: asc
    ) {
      ...AccessListSetFields
    }
  }
  ${ACCESS_LIST_SET_FIELDS}
`;

export const ACCESS_LIST_SET_LOGS_BULK = gql`
  query AccessListSetLogs($groupIds: [String!]) {
    accessListSets(
      where: { groupId_in: $groupIds }
      first: 500
      orderBy: blockNumber
      orderDirection: asc
    ) {
      ...AccessListSetFields
    }
  }
  ${ACCESS_LIST_SET_FIELDS}
`;
