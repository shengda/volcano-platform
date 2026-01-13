import { graphql } from "../../gql";
import { useMutation } from "@apollo/client";

export function useInsertSafeIntent() {
  const [insertSafeIntent] = useMutation(INSERT_SAFE_INTENT_DOC);

  return {
    insertSafeIntent,
  };
}

const INSERT_SAFE_INTENT_DOC = graphql(`
  mutation InsertSafeIntentDoc($input: ProposeSafeIntentInput!) {
    proposeSafeIntent(input: $input)
  }
`);

export function useInsertSafeIntentGroup() {
  const [insertSafeIntentGroup] = useMutation(INSERT_SAFE_INTENT_GROUP_DOC);

  return {
    insertSafeIntentGroup,
  };
}

const INSERT_SAFE_INTENT_GROUP_DOC = graphql(`
  mutation InsertSafeIntentGroupDoc($input: ProposeSafeIntentGroupInput!) {
    proposeSafeIntentGroup(input: $input)
  }
`);
