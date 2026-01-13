import { gql } from "graphql-request";

export const INTENT_ACTION_COMPLETE_LOGS = gql`
  query IntentActionCompleted($safeIntentHashes: [String!]!) {
    intentActionCompletes(where: { safeIntentHash_in: $safeIntentHashes }) {
      id
      safe
      safeIntentHash
      blockNumber
      blockTimestamp
      transactionHash
    }
  }
`;
