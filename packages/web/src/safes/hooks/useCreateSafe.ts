import { graphql } from "../../gql";
import { useMutation } from "@apollo/client";

export const useCreateSafe = () => {
  const [createSafeAccount, { loading }] = useMutation(CREATE_SAFE_ACCOUNT);
  return { createSafeAccount, loading };
};

const CREATE_SAFE_ACCOUNT = graphql(`
  mutation ImportSafe($input: ImportSafeInput!) {
    importSafe(input: $input) {
      __typename
      safeId
      organizationId
      name
      safeAddress
      ownerAddresses
      approvalThreshold
      currentNonce
      recommendedNonce
      chainId
      balances {
        assetBalance
        asset {
          symbol
          name
          decimals
          contractAddress
          priceQuote {
            price
            priceChange24H
            priceChange1H
          }
        }
      }
      policy {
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
    }
  }
`);
