import { graphql } from "../../gql";
import { useInvalidateQueries } from "../../hooks/queries/useInvalidateQueries";
import { useMutation } from "@apollo/client";

export function useProposeOwnerTransaction() {
  const { invalidateTransactions } = useInvalidateQueries();
  const [proposeOwnerTransaction, status] = useMutation(
    PROPOSE_OWNER_TRANSACTION_DOC,
    {
      onCompleted: () => invalidateTransactions(),
    },
  );

  return {
    proposeOwnerTransaction,
    status,
  };
}

const PROPOSE_OWNER_TRANSACTION_DOC = graphql(`
  mutation ProposeOwnerTransaction($input: ProposeOwnerTransactionInput!) {
    proposeOwnerTransaction(input: $input) {
      transactionId
    }
  }
`);
