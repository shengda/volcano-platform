import { graphql } from "../../gql";
import { useQuery } from "@apollo/client";

const GET_AUTOMATION_NAME_DOC = graphql(`
  query GetAutomationName($transactionId: TransactionId!) {
    getAutomationTransaction(input: { transactionId: $transactionId }) {
      transactionId
      name
    }
  }
`);

export function useGetAutomationName(transactionId: string | undefined) {
  return useQuery(GET_AUTOMATION_NAME_DOC, {
    skip: !transactionId,
    variables: { transactionId: transactionId! },
  });
}
