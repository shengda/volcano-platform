import { gql } from "graphql-request";

export const ADDED_GROUP_TO_SAFES = gql`
  query AddedGroupToSafes($safeAddress: String!) {
    addedGroupToSafes(where: { safe: $safeAddress }) {
      id
      groupId
      safe
      blockNumber
      blockTimestamp
      transactionHash
    }
  }
`;

export const REMOVED_GROUP_FROM_SAFES = gql`
  query RemovedGroupFromSafes($safeAddress: String) {
    removedGroupFromSafes(where: { safe: $safeAddress }) {
      id
      groupId
      safe
      blockNumber
      blockTimestamp
      transactionHash
    }
  }
`;
