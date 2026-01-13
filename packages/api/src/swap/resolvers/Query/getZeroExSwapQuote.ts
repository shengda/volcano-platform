import { getSafeById } from "../../../safe/resolvers/Query/safe";
import { getZeroExUrl, ZERO_EX_HEADERS } from "../../utils";
import type { QueryResolvers } from "./../../../graphql/generated/types.generated";
import { assertOrganizationAccess } from "@fountain/drizzle/src/organization/controllers/orgAccess";
import { Address } from "@fountain/protocol-sdk/src/types/Address";
import axios from "axios";

type ZeroExSwapQuoteResponse = {
  to: Address;
  data: string;
  value: string;
  allowanceTarget: Address;
};

export const getZeroExSwapQuote: NonNullable<
  QueryResolvers["getZeroExSwapQuote"]
> = async (
  _parent,
  {
    input: {
      safeId,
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

  const safe = await getSafeById(safeId);
  assertOrganizationAccess(authInfo.user, safe.organizationId);

  const uri = new URL(`${getZeroExUrl(safe.chainId)}/swap/v1/quote`);

  uri.searchParams.append("sellToken", sellToken);
  uri.searchParams.append("buyToken", buyToken);
  uri.searchParams.append("slippagePercentage", slippagePercentage.toString());
  uri.searchParams.append("takerAddress", safe.address);

  if (sellAmount) {
    uri.searchParams.append("sellAmount", sellAmount.toString());
  }
  if (buyAmount) {
    uri.searchParams.append("buyAmount", buyAmount.toString());
  }

  uri.searchParams.append("skipValidation", "true");

  try {
    const reponse = await axios.get<ZeroExSwapQuoteResponse>(uri.toString(), {
      headers: {
        ...ZERO_EX_HEADERS,
      },
    });

    return {
      __typename: "ZeroExSwapQuote",
      to: reponse.data.to,
      data: reponse.data.data,
      value: BigInt(reponse.data.value),
      allowanceTarget: reponse.data.allowanceTarget,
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
