import { graphql } from "../../gql";

export const TRANSACTION_WITH_CONFIRMATIONS_DOC = graphql(`
  query getTransactionConfirmations($transactionId: TransactionId!) {
    transaction(transactionId: $transactionId) {
      __typename
      ... on OwnerTransaction {
        transactionId
        createdAt
        confirmationDetails {
          confirmationsRequired
          confirmations {
            wallet {
              __typename
              walletId
              address
              name
              ... on InternalWallet {
                contact {
                  __typename
                  contactId
                  firstName
                  lastName
                }
              }
            }
            signerClassification
            signature
            createdAt
          }
        }
      }

      ... on DelegateTransaction {
        transactionId
        createdAt
        confirmationDetails {
          confirmationsRequired
          confirmations {
            wallet {
              __typename
              walletId
              address
              name
              ... on InternalWallet {
                contact {
                  __typename
                  contactId
                  firstName
                  lastName
                }
              }
            }
            signerClassification
            signature
            createdAt
          }
        }
      }
    }
  }
`);

export const TRANSACTION_DOC = graphql(`
  query getTransaction($transactionId: TransactionId!) {
    transaction(transactionId: $transactionId) {
      __typename
      ... on OwnerTransaction {
        transactionId
        nonce
        safeTxHash
        status
        txData {
          to
          value
          data
          operation
        }
        confirmationDetails {
          confirmationsRequired
          callerOwners
          confirmations {
            signature
            signerClassification
            createdAt
            wallet {
              __typename
              walletId
              address
              name
              ... on InternalWallet {
                createdAt
                contact {
                  __typename
                  contactId
                  firstName
                  lastName
                  createdAt
                }
              }
              ... on ExternalWallet {
                createdAt
                contact {
                  __typename
                  contactId
                  firstName
                  lastName
                  orgName
                  orgAddress
                }
              }
            }
          }
        }
        executionDetails {
          executedAt
          transactionHash
        }
        createdAt
        safe {
          ...CompactSafeFields
          balances {
            ...BalanceFragment
          }
        }
        createdBy {
          id
          firstName
          lastName
          email
          createdAt
        }

        ... on OwnerSmartContractTransaction {
          __typename
        }

        ... on OwnerBatchTransaction {
          __typename
        }

        ... on OwnerTransfer {
          __typename
          transfer {
            amount
            toAddress
            tokenAddress
          }
        }

        ... on OwnerSwap {
          ...OwnerSwapDetails
        }

        ... on SafeOwnershipUpdateTransaction {
          __typename
          ownersToAdd
          ownersToRemove
          newThreshold
        }

        ... on UpdatePolicyTransaction {
          __typename
          policyChanges {
            __typename
            groupId
            ... on AddGroupPolicyAccess {
              __typename
              policies
            }
            ... on RemoveGroupPolicyAccess {
              __typename
              policies
            }
            ... on AddDelegatesToGroup {
              __typename
              delegates
            }
            ... on RemoveDelegatesFromGroup {
              __typename
              delegates
            }
            ... on AddDestinations {
              __typename
              token
              destinations
            }
            ... on RemoveDestinations {
              __typename
              token
              destinations
            }
            ... on AddSpendingLimits {
              __typename
              token
              limits {
                valueLimit
                approvals
                timePeriod
              }
            }

            ... on SetContractAccess {
              ...SetContractAccessFragment
            }

            ... on SetAccessList {
              ...SetAccessListFragment
            }

            ... on AddSwapLimits {
              ...AddSwapLimitsFragment
            }
          }
        }
      }

      ... on StartAutomationTransaction {
        __typename
        type
        taskId
        name
      }

      ... on WalletConnectTransaction {
        ...WalletConnectDetails
      }

      ... on DelegateTransaction {
        transactionId
        transactionIndex
        delegateAddress
        delegateTxHash
        status
        txData {
          to
          value
          data
          operation
        }
        recommendedPolicy {
          groupId
        }
        confirmationDetails {
          confirmationsRequired
          callerOwners
          confirmations {
            signature
            signerClassification
            createdAt
            wallet {
              __typename
              walletId
              address
              name
              ... on InternalWallet {
                createdAt
                contact {
                  __typename
                  contactId
                  firstName
                  lastName
                  createdAt
                }
              }
              ... on ExternalWallet {
                createdAt
                contact {
                  __typename
                  contactId
                  firstName
                  lastName
                  orgName
                  orgAddress
                }
              }
            }
          }
        }
        executionDetails {
          executedAt
          transactionHash
        }
        createdAt
        safe {
          ...CompactSafeFields
          balances {
            ...BalanceFragment
          }
        }
        createdBy {
          id
          firstName
          lastName
          email
          createdAt
        }

        ... on DelegateTransfer {
          __typename
          transfer {
            amount
            toAddress
            tokenAddress
          }
        }

        ... on DelegateSwap {
          __typename
          ...DelegateSwapDetails
        }

        ... on DelegateSmartContractTransaction {
          __typename
        }

        ... on DelegateBatchTransaction {
          __typename
        }
      }
    }
  }
`);

export const BUILT_TRANSACTION_DOC = graphql(`
  query getBuiltTransaction($id: String!) {
    builtTransaction(id: $id) {
      __typename

      # ... on OwnerTransaction {
      ... on StartAutomationTransaction {
        __typename
        transactionId
        nonce
        safeTxHash
        status
        txData {
          to
          value
          data
          operation
        }

        executionDetails {
          executedAt
          transactionHash
        }
        createdAt
        safe {
          ...CompactSafeFields
          balances {
            ...BalanceFragment
          }
        }
        createdBy {
          id
          firstName
          lastName
        }
        type
        taskId
        name
      }

      ... on SafeIntent {
        # __typename
        ...FullSafeIntent
      }
    }
  }
`);

export const SAFE_TRANSACTIONS_DOC = graphql(`
  query getTransactions($input: TransactionsInput!) {
    transactions(input: $input) {
      __typename
      ... on OwnerTransaction {
        transactionId
        nonce
        status
        safeTxHash
        txData {
          to
          value
          data
          operation
        }
        confirmationDetails {
          callerOwners
          confirmationsRequired
          confirmations {
            signerClassification
            createdAt
            wallet {
              __typename
              walletId
              name
              address
              createdAt
              ... on InternalWallet {
                createdAt
                contact {
                  createdAt
                  contactId
                  email
                  firstName
                  lastName
                  orgName
                }
              }
            }
          }
        }
        executionDetails {
          executedAt
          transactionHash
        }
        createdAt
        safe {
          safeId
          name
          safeAddress
          approvalThreshold
          chainId
        }
        createdBy {
          id
          firstName
          lastName
          email
        }

        ... on OwnerTransfer {
          __typename
          transfer {
            amount
            toAddress
            tokenAddress
          }
        }

        ... on OwnerSwap {
          __typename
          ...OwnerSwapDetails
        }

        ... on OwnerSmartContractTransaction {
          __typename
        }

        ... on OwnerBatchTransaction {
          __typename
        }

        ... on SafeOwnershipUpdateTransaction {
          __typename
          ownersToAdd
          ownersToRemove
          newThreshold
        }

        ... on StartAutomationTransaction {
          __typename
          type
          taskId
        }

        ... on UpdatePolicyTransaction {
          __typename
          policyChanges {
            __typename
            groupId
            ... on AddGroupPolicyAccess {
              __typename
              policies
            }
            ... on RemoveGroupPolicyAccess {
              __typename
              policies
            }
            ... on AddDelegatesToGroup {
              __typename
              delegates
            }
            ... on RemoveDelegatesFromGroup {
              __typename
              delegates
            }
            ... on AddDestinations {
              __typename
              token
              destinations
            }
            ... on RemoveDestinations {
              __typename
              token
              destinations
            }
            ... on AddSpendingLimits {
              __typename
              token
              limits {
                valueLimit
                approvals
                timePeriod
              }
            }
          }
        }
      }

      ... on WalletConnectTransaction {
        ...WalletConnectDetails
      }

      ... on DelegateTransaction {
        transactionId
        transactionIndex
        delegateTxHash
        status
        txData {
          to
          value
          data
          operation
        }
        confirmationDetails {
          callerOwners
          confirmationsRequired
          confirmations {
            signerClassification
            createdAt
            wallet {
              __typename
              walletId
              name
              address
              createdAt
              ... on InternalWallet {
                createdAt
                contact {
                  createdAt
                  contactId
                  email
                  firstName
                  lastName
                  orgName
                }
              }
            }
          }
        }
        executionDetails {
          executedAt
          transactionHash
        }
        createdAt
        safe {
          safeId
          name
          safeAddress
          approvalThreshold
          chainId
        }
        createdBy {
          id
          firstName
          lastName
          email
        }

        ... on DelegateTransfer {
          __typename
          transfer {
            amount
            toAddress
            tokenAddress
          }
        }

        ... on DelegateSwap {
          __typename
          ...DelegateSwapDetails
        }

        ... on DelegateSmartContractTransaction {
          __typename
        }

        ... on DelegateBatchTransaction {
          __typename
        }
      }
    }
  }
`);
