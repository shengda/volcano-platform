import { assertSingleValue, buildYogaExecutor, graphql } from "../graphql";
import { CreateOwnerTransferInput } from "../graphql/generated/graphql";
import { isNullish } from "@fountain/common/src/Undefined";

const API = buildYogaExecutor();

const CREATE_OWNER_TRANSFER = graphql(`
  mutation createOwnerTransfer($input: CreateOwnerTransferInput!) {
    createOwnerTransfer(input: $input) {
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
      safe {
        safeId
      }
      createdBy {
        id
      }
      confirmationDetails {
        confirmationsRequired
      }
      transfer {
        tokenAddress
        toAddress
        amount
      }
    }
  }
`);

export const createOwnerTransfer = async (input: CreateOwnerTransferInput) => {
  const transferResult = await API({
    document: CREATE_OWNER_TRANSFER,
    variables: {
      input,
    },
  });
  assertSingleValue(transferResult);
  if (isNullish(transferResult.data)) {
    throw new Error(
      `Create owner transfer was unsuccessful!: ${JSON.stringify(
        transferResult,
      )}`,
    );
  }
  return transferResult.data.createOwnerTransfer;
};
