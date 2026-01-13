import { graphql } from "../../../gql";
import { useLazyQuery } from "@apollo/client";

export const useGetLazyZeroExSwapPrice = () => {
  return useLazyQuery(ZERO_EX_SWAP_PRICE);
};

const ZERO_EX_SWAP_PRICE = graphql(`
  query ZeroExSwapPrice($input: ZeroExSwapPriceInput!) {
    getZeroExSwapPrice(input: $input) {
      __typename
      ... on ZeroExSwapPrice {
        buyAmount
        sellAmount
      }
      ... on ErrorResponse {
        error {
          code
          reason
          description
        }
      }
    }
  }
`);
