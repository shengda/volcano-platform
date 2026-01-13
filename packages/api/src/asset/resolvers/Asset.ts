import type { AssetResolvers } from "../../graphql/generated/types.generated";
import { getLatestPriceQuote } from "@fountain/drizzle/src/asset/loaders/priceLoader";

export const Asset: AssetResolvers = {
  priceQuote({ symbol }) {
    return getLatestPriceQuote(symbol);
  },
};
