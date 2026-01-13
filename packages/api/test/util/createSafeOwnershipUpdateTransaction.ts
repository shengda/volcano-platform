import { assertSingleValue, buildYogaExecutor, graphql } from "../graphql";
import { CreateSafeOwnershipUpdateTransactionInput } from "../graphql/generated/graphql";
import { isNullish } from "@fountain/common/src/Undefined";

const API = buildYogaExecutor();

const CREATE_SAFE_OWNERSHIP_UPDATE_TRANSACTION = graphql(`
  mutation CreateSafeOwnershipUpdateTransaction(
    $input: CreateSafeOwnershipUpdateTransactionInput!
  ) {
    createSafeOwnershipUpdateTransaction(input: $input) {
      transactionId
      txData {
        to
        value
        data
        operation
      }
      safeTxHash
      nonce
    }
  }
`);

export const createSafeOwnershipUpdateTransaction = async (
  input: CreateSafeOwnershipUpdateTransactionInput,
) => {
  const ownershipResult = await API({
    document: CREATE_SAFE_OWNERSHIP_UPDATE_TRANSACTION,
    variables: {
      input,
    },
  });
  assertSingleValue(ownershipResult);
  if (isNullish(ownershipResult.data)) {
    throw new Error(
      `Create ownership update was unsuccessful!: ${JSON.stringify(
        ownershipResult,
      )}`,
    );
  }
  return ownershipResult.data.createSafeOwnershipUpdateTransaction;
};
