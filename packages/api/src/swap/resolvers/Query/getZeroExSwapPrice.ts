import { getZeroExUrl, ZERO_EX_HEADERS } from "../../utils";
import type { QueryResolvers } from "./../../../graphql/generated/types.generated";
import {
  ECOIN_ADDY_ARBITRUM,
  GCOIN_ADDY_ARBITRUM,
} from "@fountain/protocol-sdk/src/assets/ARBITRUM_MAINNET";
import {
  ECOIN_ADDY_BASE,
  GCOIN_ADDY_BASE,
} from "@fountain/protocol-sdk/src/assets/BASE_MAINNET";
import { LOG } from "@fountain/protocol-sdk/src/logs/logger";
import { Address } from "@fountain/protocol-sdk/src/types/Address";
import { ChainId } from "@fountain/protocol-sdk/src/types/ChainId";
import axios from "axios";

type ZeroExSwapPriceResponse = {
  price: string;
  value: string;
  buyTokenAddress: Address;
  sellTokenAddress: Address;
  buyAmount: string;
  sellAmount: string;
  sources?: {
    name: string;
    proportion: string;
  }[];
};

export const getZeroExSwapPrice: NonNullable<
  QueryResolvers["getZeroExSwapPrice"]
> = async (
  _parent,
  {
    input: {
      chainId,
      buyToken,
      sellToken,
      slippagePercentage,
      buyAmount,
      sellAmount,
    },
  },
  { authInfo },
) => {
  if (!authInfo?.user) throw new Error("Unauthenticated");
  if ((!!buyAmount && !!sellAmount) || (!buyAmount && !sellAmount)) {
    throw new Error("Exactly one of buyAmount or sellAmount must be provided");
  }

  let gcoinAndEcoin: string[];
  switch (chainId) {
    case ChainId.BASE_MAINNET:
      gcoinAndEcoin = [
        GCOIN_ADDY_BASE.toLowerCase(),
        ECOIN_ADDY_BASE.toLowerCase(),
      ];
      break;
    case ChainId.ARBITRUM_MAINNET:
      gcoinAndEcoin = [
        GCOIN_ADDY_ARBITRUM.toLowerCase(),
        ECOIN_ADDY_ARBITRUM.toLowerCase(),
      ];
      break;
    default:
      gcoinAndEcoin = [];
  }

  const uri = new URL(`${getZeroExUrl(chainId)}/swap/v1/price`);
  uri.searchParams.append("sellToken", sellToken);

  uri.searchParams.append("buyToken", buyToken);
  uri.searchParams.append("slippagePercentage", slippagePercentage.toString());

  if (sellAmount) {
    uri.searchParams.append("sellAmount", sellAmount.toString());
  }
  if (buyAmount) {
    uri.searchParams.append("buyAmount", buyAmount.toString());
  }

  uri.searchParams.append("skipValidation", "true");

  try {
    const response = await axios.get<ZeroExSwapPriceResponse>(uri.toString(), {
      headers: {
        ...ZERO_EX_HEADERS,
      },
    });

    if (
      gcoinAndEcoin.length &&
      gcoinAndEcoin.includes(sellToken.toLowerCase()) &&
      gcoinAndEcoin.includes(buyToken.toLowerCase()) &&
      response.data.sources?.some(
        (source) => source.name !== "Uniswap_V2" && source.proportion !== "0",
      )
    ) {
      LOG.error("Liquidity for playground tokens not on Uniswap V2");
    }

    return {
      __typename: "ZeroExSwapPrice",
      buyTokenAddress: response.data.buyTokenAddress,
      sellTokenAddress: response.data.sellTokenAddress,
      buyAmount: BigInt(response.data.buyAmount),
      sellAmount: BigInt(response.data.sellAmount),
    };
  } catch (error: unknown) {
    if (axios.isAxiosError(error) && error.response?.data?.reason) {
      const { code, reason, validationErrors } = error.response.data;
      const description =
        validationErrors?.[0]?.description ??
        validationErrors?.[0]?.reason ??
        reason;

      return {
        __typename: "ErrorResponse",
        error: {
          code,
          reason,
          description,
        },
      };
    } else {
      throw error;
    }
  }
};
