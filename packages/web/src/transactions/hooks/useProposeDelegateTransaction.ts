import { graphql } from "../../gql";
import { useInvalidateQueries } from "../../hooks/queries/useInvalidateQueries";
import { useMutation } from "@apollo/client";

export function useProposeDelegateTransaction() {
  const { invalidateTransactions } = useInvalidateQueries();

  const [proposeDelegateTransaction, status] = useMutation(
    PROPOSE_DELEGATE_TRANSACTION_DOC,
    {
      onCompleted: () => invalidateTransactions(),
    },
  );

  return {
    proposeDelegateTransaction,
    status,
  };
}

const PROPOSE_DELEGATE_TRANSACTION_DOC = graphql(`
  mutation ProposeDelegateTransaction(
    $input: ProposeDelegateTransactionInput!
  ) {
    proposeDelegateTransaction(input: $input) {
      transactionId
    }
  }
`);
