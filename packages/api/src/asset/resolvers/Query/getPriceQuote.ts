import type { QueryResolvers } from "./../../../graphql/generated/types.generated";
import { getLatestPriceQuote } from "@fountain/drizzle/src/asset/loaders/priceLoader";

export const getPriceQuote: NonNullable<
  QueryResolvers["getPriceQuote"]
> = async (_parent, { symbol }, _ctx) => {
  const price = await getLatestPriceQuote(symbol);

  if (!price) throw new Error("Price not found");

  return price;
};
