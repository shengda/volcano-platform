import { graphql } from "../../gql";

export const submitConfirmationDoc = graphql(`
  mutation submitConfirmation($input: SubmitConfirmationInput!) {
    submitConfirmation(input: $input) {
      __typename
      ... on OwnerTransaction {
        transactionId
        safeTxHash
        nonce
        txData {
          to
          value
          data
          operation
        }
        confirmationDetails {
          confirmations {
            wallet {
              walletId
            }
            signature
            createdAt
          }
        }
      }

      ... on DelegateTransaction {
        transactionId
        delegateTxHash
        transactionIndex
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
          confirmations {
            wallet {
              walletId
            }
            signature
            createdAt
          }
        }
      }
    }
  }
`);
