import { graphql } from "../generated/gql";

graphql(`
  fragment OwnerSwapDetails on OwnerSwap {
    swap {
      sellToken
      buyToken
      sellAmount
      buyAmount
      recipient
      type
    }
  }
`);

graphql(`
  fragment DelegateSwapDetails on DelegateSwap {
    swap {
      sellToken
      buyToken
      sellAmount
      buyAmount
      recipient
      type
    }
  }
`);

graphql(`
  fragment AutomationExecutionDetails on AutomationExecutionDetailsRes {
    __typename
    gasFee
    blockTimestamp
    incomingTransfers {
      from
      to
      value
      tokenAddress
    }
    outgoingTransfers {
      from
      to
      value
      tokenAddress
    }
    removePositionStats {
      totalLiquidityBefore
      removedLiquidity
      receivedTokens {
        tokenAddress
        amount
        symbol
        decimals
      }
    }
    feeDetails {
      slippage
      gelatoFee
    }
  }
`);

graphql(`
  fragment FullSafeIntent on SafeIntent {
    __typename
    id
    safe {
      ...CompactSafeFields
    }
    signatures {
      walletId
      createdAt
      walletName
      walletAddress
      userId
    }
    isForPlayground
    signaturesRequired
    transactionStatus
    safeIntent
    name
    safeIntentHash
    actionStatus
    createdBy {
      id
      firstName
      lastName
    }
    createdAt
  }
`);

graphql(`
  fragment WalletConnectDetails on WalletConnectTransaction {
    __typename
    pairingTopic
    topic
    eventId
    sourceName
    createdBy {
      id
      firstName
      lastName
      email
    }
    confirmationDetails {
      ...ConfirmationDetails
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
    sourceName
    status
    transactionId
    txData {
      to
      value
      data
      operation
    }
  }
`);

export const ConfirmationDetailsFragment = graphql(`
  fragment ConfirmationDetails on TransactionConfirmationDetails {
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
`);
