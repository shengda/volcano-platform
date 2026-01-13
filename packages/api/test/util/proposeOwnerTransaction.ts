import { assertSingleValue, buildYogaExecutor, graphql } from "../graphql";
import { ProposeOwnerTransactionInput } from "../graphql/generated/graphql";
import { isNullish } from "@fountain/common/src/Undefined";

const API = buildYogaExecutor();

const PROPOSE_OWNER_TRANSACTION = graphql(`
  mutation ProposeOwnerTransaction($input: ProposeOwnerTransactionInput!) {
    proposeOwnerTransaction(input: $input) {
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

      ... on OwnerTransfer {
        transfer {
          tokenAddress
          toAddress
          amount
        }
      }

      ... on StartAutomationTransaction {
        type
      }

      ... on OwnerSwap {
        swap {
          sellToken
          buyToken
          sellAmount
          buyAmount
          recipient
          type
        }
      }

      ... on UpdatePolicyTransaction {
        policyChanges {
          groupId
        }
      }

      ... on SafeOwnershipUpdateTransaction {
        newThreshold
        ownersToAdd
        ownersToRemove
      }
    }
  }
`);

export const proposeOwnerTransaction = async (
  input: ProposeOwnerTransactionInput,
) => {
  const txResult = await API({
    document: PROPOSE_OWNER_TRANSACTION,
    variables: {
      input,
    },
  });
  assertSingleValue(txResult);
  if (isNullish(txResult.data)) {
    throw new Error(
      `Propose owner transaction was unsuccessful!: ${JSON.stringify(
        txResult,
      )}`,
    );
  }
  return txResult.data.proposeOwnerTransaction;
};
