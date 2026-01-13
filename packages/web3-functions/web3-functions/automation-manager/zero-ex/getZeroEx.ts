import {
  CHAIN_ID_TO_ZERO_EX_URL,
  DEFAULT_ZERO_EX_REFERRAL_FEE,
  MAX_ZERO_EX_REFERRAL_FEE,
} from "./constants";

import qs from "qs";
import { ZeroExApiWrapperArgs } from "./types";
import { GelatoSecrets } from "../types";

interface ZeroExPriceRes {
  price: string;
}

const _getZeroExApiCall = async ({
  parsedArgs,
  mode,
  secrets,
  ownerAddress,
}: {
  parsedArgs: ZeroExApiWrapperArgs;
  mode: "price" | "quote";
  secrets?: GelatoSecrets;
  ownerAddress?: string;
}) => {
  const zeroExUrl = CHAIN_ID_TO_ZERO_EX_URL[parsedArgs.chainId];
  if (!zeroExUrl) {
    throw new Error("Invalid chainId for zero ex price resolver");
  }

  const secretKey =
    (await secrets?.get("ZERO_EX_API_KEY")) || process.env.ZERO_EX_API_KEY;
  if (secretKey === undefined) {
    throw new Error("Missing 0x api key");
  }

  const buyTokenPercentageFee = Number(
    (await secrets?.get("ZERO_EX_REFERRAL_FEE")) ||
      DEFAULT_ZERO_EX_REFERRAL_FEE,
  );

  if (buyTokenPercentageFee > MAX_ZERO_EX_REFERRAL_FEE) {
    throw new Error("Invalid 0x referral fee");
  }

  const queryParams = qs.stringify({
    ...parsedArgs.apiParams,
    buyTokenPercentageFee: ownerAddress ? buyTokenPercentageFee : undefined,
    feeRecipient: ownerAddress,
  });

  const result = await fetch(`${zeroExUrl}/swap/v1/${mode}?${queryParams}`, {
    headers: { "0x-api-key": secretKey },
  });

  if (!result || !result.ok) {
    throw new Error("Unable to fetch 0x api");
  }

  return await result.json();
};

export const getZeroExPrice = async (
  parsedArgs: ZeroExApiWrapperArgs,
  secrets?: GelatoSecrets,
): Promise<ZeroExPriceRes> => {
  return (await _getZeroExApiCall({
    parsedArgs,
    mode: "price",
    secrets,
  })) as ZeroExPriceRes;
};

export const getZeroExQuote = async ({
  parsedArgs,
  ownerAddress,
  secrets,
}: {
  parsedArgs: ZeroExApiWrapperArgs;
  ownerAddress: string;
  secrets?: GelatoSecrets;
}) => {
  return await _getZeroExApiCall({
    parsedArgs,
    mode: "quote",
    secrets,
    ownerAddress,
  });
};
