import { assertSingleValue, buildYogaExecutor, graphql } from "../graphql";
import { SubmitConfirmationInput } from "../graphql/generated/graphql";

const API = buildYogaExecutor();

const SUBMIT_CONFIRMATION = graphql(`
  mutation SubmitConfirmation($input: SubmitConfirmationInput!) {
    submitConfirmation(input: $input) {
      ... on OwnerTransaction {
        transactionId
        safeTxHash
        status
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
              address
            }
            signerClassification
            signature
            createdAt
          }
        }
      }

      ... on DelegateTransaction {
        transactionId
        delegateTxHash
        status
        transactionIndex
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
              address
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

export const submitConfirmation = async (input: SubmitConfirmationInput) => {
  const confirmationResult = await API({
    document: SUBMIT_CONFIRMATION,
    variables: {
      input,
    },
  });
  assertSingleValue(confirmationResult);
  return confirmationResult;
};
