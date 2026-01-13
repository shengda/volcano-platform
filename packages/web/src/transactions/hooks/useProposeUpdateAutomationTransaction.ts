import { graphql } from "../../gql";
import { useInvalidateQueries } from "../../hooks/queries/useInvalidateQueries";
import { useMutation } from "@apollo/client";

export function useProposeUpdateAutomationTransaction() {
  const { invalidateTransactions } = useInvalidateQueries();
  const [proposeUpdateAutomationTransaction, status] = useMutation(
    PROPOSE_UPDATE_AUTOMATION_TRANSACTION_DOC,
    {
      onCompleted: () => invalidateTransactions(),
    },
  );

  return {
    proposeUpdateAutomationTransaction,
    status,
  };
}

const PROPOSE_UPDATE_AUTOMATION_TRANSACTION_DOC = graphql(`
  mutation ProposeUpdateAutomationTransaction(
    $input: ProposeUpdateAutomationInput!
  ) {
    proposeUpdateAutomationTransaction(input: $input) {
      transactionId
    }
  }
`);
