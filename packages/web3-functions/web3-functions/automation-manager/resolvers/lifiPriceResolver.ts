import { LifiPriceResolverSchema } from "../lifi/types";
import { compareWithCondition } from "./utils";
import { getLifiQuoteApiCall } from "../lifi/getLifiQuoteApiCall";
import BN from "bignumber.js";
import { GelatoSecrets } from "../types";

export const validateLiFiPriceResolver = async (
  lifiRequestString: string,
  secrets?: GelatoSecrets,
) => {
  const parsedSchema = LifiPriceResolverSchema.parse(
    JSON.parse(lifiRequestString),
  );

  const quoteRes = await getLifiQuoteApiCall(
    parsedSchema.priceFetchingArgs,
    secrets,
  );

  const adjustedThreshold = new BN(parsedSchema.triggerPrice)
    .shiftedBy(-quoteRes.action.toToken.decimals)
    .toString();
  const estimatedPrice = estimatePrice({
    fromAmount: quoteRes.estimate.fromAmount,
    fromDecimals: quoteRes.action.fromToken.decimals,
    toAmount: quoteRes.estimate.toAmount,
    toDecimals: quoteRes.action.toToken.decimals,
  });

  return compareWithCondition(
    estimatedPrice,
    adjustedThreshold,
    parsedSchema.condition,
  );
};

// NOTE: returns the price in terms of fromAsset in decimal format (same as 0x)
export const estimatePrice = ({
  fromAmount,
  fromDecimals,
  toAmount,
  toDecimals,
}: {
  fromAmount: string;
  fromDecimals: number;
  toAmount: string;
  toDecimals: number;
}) => {
  const toBN = new BN(toAmount).shiftedBy(-toDecimals);
  const fromBN = new BN(fromAmount).shiftedBy(-fromDecimals);
  return toBN.div(fromBN).toString();
};
