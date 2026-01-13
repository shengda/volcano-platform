import { graphql } from "../../gql";

export const SAFE_INTENT_DOC = graphql(`
  query GetSafeIntent($id: String!) {
    safeIntent(id: $id) {
      ...FullSafeIntent
    }
  }
`);

export const SAFE_INTENTS_DOC = graphql(`
  query GetSafeIntents($input: SafeIntentsInput!) {
    safeIntents(input: $input) {
      ...FullSafeIntent
    }
  }
`);

export const SAFE_INTENT_GROUP_DOC = graphql(`
  query GetSafeIntentGroup($id: String!) {
    safeIntentGroup(id: $id) {
      id
      safeIntents {
        ...FullSafeIntent
      }
    }
  }
`);

export const UPDATE_SAFE_INTENT = graphql(`
  mutation UpdateSafeIntent($input: UpdateSafeIntentInput!) {
    updateSafeIntent(input: $input)
  }
`);
