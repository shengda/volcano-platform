import { graphql } from "../../gql";
import { useMutation } from "@apollo/client";

export function useCreateCustomAbi() {
  return useMutation(CREATE_CUSTOM_ABI);
}

const CREATE_CUSTOM_ABI = graphql(`
  mutation CreateCustomAbi($input: CreateCustomAbiInput!) {
    createCustomAbi(input: $input) {
      contractAddress
    }
  }
`);
