import { graphql } from "../../gql";
import { useQuery } from "@apollo/client";

const TOKEN_PRICE_QUERY = graphql(`
  query PriceQuote($symbol: String!) {
    getPriceQuote(symbol: $symbol) {
      price
      priceChange1H
      priceChange24H
      priceChange7D
      priceChange30D
      currency
      updatedAt
    }
  }
`);

/**
 * Fetch token price given token symbol. Result is cached.
 */
export const usePriceQuote = (symbol?: string) => {
  return useQuery(TOKEN_PRICE_QUERY, {
    variables: { symbol: symbol ?? "" },
    skip: !symbol,
  });
};
