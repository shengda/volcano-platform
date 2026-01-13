import { assertSingleValue, buildYogaExecutor, graphql } from "../graphql";
import { CreateDelegateTransferInput } from "../graphql/generated/graphql";
import { isNullish } from "@fountain/common/src/Undefined";

const API = buildYogaExecutor();

const CREATE_DELEGATE_TRANSFER = graphql(`
  mutation createDelegateTransfer_util_createDelegateTransfer_ts(
    $input: CreateDelegateTransferInput!
  ) {
    createDelegateTransfer(input: $input) {
      __typename
      transactionId
      delegateAddress
      delegateTxHash
      transactionIndex
      status
      txData {
        to
        value
        data
        operation
      }
      safe {
        safeId
        safeAddress
      }
      createdBy {
        id
      }
      confirmationDetails {
        confirmationsRequired
      }
      executionDetails {
        isSuccessful
      }
      recommendedPolicy {
        groupId
      }
      transfer {
        tokenAddress
        toAddress
        amount
      }
    }
  }
`);

export const createDelegateTransfer = async (
  input: CreateDelegateTransferInput,
) => {
  const transferResult = await API({
    document: CREATE_DELEGATE_TRANSFER,
    variables: { input },
  });
  assertSingleValue(transferResult);
  if (isNullish(transferResult.data)) {
    throw new Error(
      `Create delegate transfer was unsuccessful!: ${JSON.stringify(
        transferResult,
      )}`,
    );
  }
  return transferResult.data.createDelegateTransfer;
};
