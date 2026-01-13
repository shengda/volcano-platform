import qs from "qs";
import { GelatoSecrets } from "../types";
import { LifiRequest } from "./types";

interface LifiToken {
  address: string;
  decimals: number;
}

interface LifiQuoteRes {
  estimate: {
    fromAmount: string;
    toAmount: string;
    approvalAddress: string;
  };
  transactionRequest: {
    to: string;
    data: string;
    value: string;
  };
  action: {
    fromToken: LifiToken;
    toToken: LifiToken;
    fromAmount: string;
  };
}

// TODO: wrap in a retry
export const getLifiQuoteApiCall = async (
  props: LifiRequest,
  secrets?: GelatoSecrets,
): Promise<LifiQuoteRes> => {
  // TODO: Actually use this in the request (works without it, but should be used)
  const apiKey = await secrets?.get("LIFI_API_KEY");
  // if (!apiKey) {
  //   throw new Error("LIFI_API_KEY not found");
  // }

  const queryParams = qs.stringify(props);

  const response = await fetch(`https://li.quest/v1/quote?${queryParams}`, {
    headers: { "x-api-key": apiKey } as Record<string, string>,
  });

  if (!response || !response.ok) {
    const responseBody = await response.json();
    const message = responseBody.message;
    throw new Error(
      `LiFi error: ${!!response ? message : "could not get price quote"}`,
    );
  }

  return (await response.json()) as LifiQuoteRes;
};
