import { graphql } from "../../gql";
import { useMutation } from "@apollo/client";

export function useAddSecretsToTaskId() {
  const [addSecretsToTaskId] = useMutation(ADD_SECRETS_TO_TASK_ID_DOC);

  return {
    addSecretsToTaskId,
  };
}

const ADD_SECRETS_TO_TASK_ID_DOC = graphql(`
  mutation AddSecretsToTaskIdMutation($input: AddSecretsToTaskIdInput!) {
    addSecretsToTaskIdMutation(input: $input)
  }
`);
