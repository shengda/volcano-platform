import { assertSingleValue, buildYogaExecutor, graphql } from "../graphql";
import { CreateUpdatePolicyTransactionInput } from "../graphql/generated/graphql";
import { isNullish } from "@fountain/common/src/Undefined";

const API = buildYogaExecutor();

const CREATE_UPDATE_POLICY_TRANSACTION = graphql(`
  mutation createUpdatePolicyTransaction(
    $input: CreateUpdatePolicyTransactionInput!
  ) {
    createUpdatePolicyTransaction(input: $input) {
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
      policyChanges {
        __typename
        groupId
        ... on AddSpendingLimits {
          token
          limits {
            valueLimit
            timePeriod
            approvals
          }
        }
        ... on AddDestinations {
          token
          destinations
        }
      }
    }
  }
`);

export const createUpdatePolicyTransaction = async (
  input: CreateUpdatePolicyTransactionInput,
) => {
  const policyResult = await API({
    document: CREATE_UPDATE_POLICY_TRANSACTION,
    variables: { input },
  });
  assertSingleValue(policyResult);
  if (isNullish(policyResult.data)) {
    throw new Error(
      `Create policy update was unsuccessful!: ${JSON.stringify(policyResult)}`,
    );
  }
  return policyResult.data.createUpdatePolicyTransaction;
};
