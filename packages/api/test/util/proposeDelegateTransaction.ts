import { assertSingleValue, buildYogaExecutor, graphql } from "../graphql";
import { ProposeDelegateTransactionInput } from "../graphql/generated/graphql";
import { isNullish } from "@fountain/common/src/Undefined";

const API = buildYogaExecutor();

const PROPOSE_DELEGATE_TRANSACTION = graphql(`
  mutation ProposeDelegateTransaction(
    $input: ProposeDelegateTransactionInput!
  ) {
    proposeDelegateTransaction(input: $input) {
      __typename
      transactionId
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
      }
      createdBy {
        id
      }
      confirmationDetails {
        confirmationsRequired
        confirmations {
          signerClassification
          signature
          wallet {
            walletId
            address
          }
        }
      }
      recommendedPolicy {
        groupId
        delegates
        transferControls {
          tokenAddress
          destinations
          spendingLimits {
            valueLimit
            timePeriod
            approvals
          }
        }
      }

      ... on DelegateTransfer {
        transfer {
          tokenAddress
          toAddress
          amount
        }
      }

      ... on DelegateSwap {
        swap {
          sellToken
          buyToken
          sellAmount
          buyAmount
          recipient
          type
        }
      }
    }
  }
`);

export const proposeDelegateTransaction = async (
  input: ProposeDelegateTransactionInput,
) => {
  const txResult = await API({
    document: PROPOSE_DELEGATE_TRANSACTION,
    variables: {
      input,
    },
  });
  assertSingleValue(txResult);
  if (isNullish(txResult.data)) {
    throw new Error(
      `Propose delegate transaction was unsuccessful!: ${JSON.stringify(
        txResult,
      )}`,
    );
  }
  return txResult.data.proposeDelegateTransaction;
};
