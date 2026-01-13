import { assertSingleValue, buildYogaExecutor, graphql } from "../graphql";
import { isNullish } from "@fountain/common/src/Undefined";
import { TransactionId } from "@fountain/drizzle/src/transaction/database/getTransactions";

const API = buildYogaExecutor();

const CREATE_REJECT_TRANSACTION = graphql(`
  mutation createRejectTransaction($transactionId: TransactionId!) {
    createRejectTransaction(transactionId: $transactionId) {
      __typename
      transactionId
      safeTxHash
      nonce
      status
      txData {
        to
        value
        data
        operation
      }
    }
  }
`);

export const createRejectTransaction = async (transactionId: TransactionId) => {
  const rejectResult = await API({
    document: CREATE_REJECT_TRANSACTION,
    variables: {
      transactionId,
    },
  });
  assertSingleValue(rejectResult);
  if (isNullish(rejectResult.data)) {
    throw new Error(
      `Create reject transaction was unsuccessful!: ${JSON.stringify(
        rejectResult,
      )}`,
    );
  }
  return rejectResult.data.createRejectTransaction;
};
