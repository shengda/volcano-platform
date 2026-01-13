import { assertSingleValue, buildYogaExecutor, graphql } from "../graphql";
import { isNullish } from "@fountain/common/src/Undefined";
import { TransactionId } from "@fountain/drizzle/src/transaction/database/getTransactions";

const API = buildYogaExecutor();

const GET_TRANSACTION = graphql(`
  query getTransaction($transactionId: TransactionId!) {
    transaction(transactionId: $transactionId) {
      __typename
      ... on OwnerTransaction {
        transactionId
        status
        txData {
          to
          value
          data
          operation
        }
        safeTxHash
        nonce
        safe {
          safeId
        }
        createdBy {
          id
        }
        confirmationDetails {
          confirmationsRequired
        }
        executionDetails {
          isSuccessful
          executedAt
          transactionHash
        }
        ... on OwnerTransfer {
          transfer {
            tokenAddress
            toAddress
            amount
          }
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
      }

      ... on DelegateTransaction {
        transactionId
        status
        txData {
          to
          value
          data
          operation
        }
        delegateTxHash
        delegateAddress
        transactionIndex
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
          executedAt
          transactionHash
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
  }
`);

export const getTransaction = async (transactionId: TransactionId) => {
  const transactionResult = await API({
    document: GET_TRANSACTION,
    variables: {
      transactionId,
    },
  });
  assertSingleValue(transactionResult);
  if (isNullish(transactionResult.data)) {
    throw new Error(
      `Get transaction was unsuccessful!: ${JSON.stringify(transactionResult)}`,
    );
  }
  return transactionResult.data.transaction;
};
