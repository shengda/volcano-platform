import { graphql } from "../../gql";
import { useLazyQuery } from "@apollo/client";

export const useLazyGenerateTransactionFromArgs = () => {
  return useLazyQuery(GENERATE_TRANSACTION_FROM_ARGS);
};

const GENERATE_TRANSACTION_FROM_ARGS = graphql(`
  query GenerateTransactionFromArgs($input: GenerateTransactionInput!) {
    generateTransactionFromArgs(input: $input) {
      to
      value
      data
      operation
    }
  }
`);
