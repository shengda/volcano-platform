import { graphql } from "../../gql";
import { useMutation } from "@apollo/client";

export function useRejectDelegateTransaction() {
  const [rejectDelegateTransaction, status] = useMutation(
    REJECT_DELEGATE_TRANSACTION_DOC,
  );

  return {
    rejectDelegateTransaction,
    status,
  };
}

const REJECT_DELEGATE_TRANSACTION_DOC = graphql(`
  mutation RejectDelegateTransaction($transactionId: TransactionId!) {
    rejectDelegateTransaction(transactionId: $transactionId) {
      transactionId
    }
  }
`);
