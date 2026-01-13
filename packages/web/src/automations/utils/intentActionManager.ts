import { graphql } from "../../gql";
import { useMutation } from "@apollo/client";

export function useSignSafeIntent() {
  const [signSafeIntent] = useMutation(SIGN_SAFE_INTENT_DOC);

  return {
    signSafeIntent,
  };
}

const SIGN_SAFE_INTENT_DOC = graphql(`
  mutation SignSafeIntentDoc($input: SignSafeIntentInput!) {
    signSafeIntent(input: $input)
  }
`);
