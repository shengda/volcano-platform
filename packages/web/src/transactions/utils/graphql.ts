import { graphql } from "../../gql";

export const SAFE_TRANSACTIONS_WITH_NONCE_DOC = graphql(`
  query getSafeTransactionsData(
    $organizationId: OrganizationId!
    $safeId: SafeId
    $transactionTypes: [TransactionType!]
  ) {
    transactions(
      input: {
        organizationId: $organizationId
        safeId: $safeId
        transactionTypes: $transactionTypes
      }
    ) {
      __typename
      ... on OwnerTransaction {
        transactionId
        nonce
        ... on OwnerTransfer {
          transfer {
            amount
            tokenAddress
          }
        }
      }
      ... on DelegateTransaction {
        transactionId
      }
    }
  }
`);

export const SAFE_TRANSACTIONS_WITH_NONCE_AND_CREATED_BY_DOC = graphql(`
  query getSafeTransactionsInfo(
    $organizationId: OrganizationId!
    $safeId: SafeId
  ) {
    transactions(input: { organizationId: $organizationId, safeId: $safeId }) {
      __typename
      ... on OwnerTransaction {
        transactionId
        nonce
        createdBy {
          firstName
          lastName
          email
        }
      }

      ... on DelegateTransaction {
        transactionId
        transactionIndex
        createdBy {
          firstName
          lastName
          email
        }
      }
      ... on StartAutomationTransaction {
        __typename
        type
      }
    }
  }
`);

export const SAFE_WITH_NONCE_DOC = graphql(`
  query SafeWithNonce($safeId: SafeId!) {
    safe(input: { safeId: $safeId }) {
      safeId
      currentNonce
      recommendedNonce
    }
  }
`);
