import { formatNumber, removeTrailingZeros } from "./numbers";
import { TOKEN_INFO_BY_CHAIN_ADDRESS } from "@fountain/protocol-sdk";
import { Address } from "@fountain/protocol-sdk/src/types/Address";
import { ChainAddress } from "@fountain/protocol-sdk/src/types/ChainAddress";
import { ChainId } from "@fountain/protocol-sdk/src/types/ChainId";
import BigNumber from "bignumber.js";
import DefiUtils from "defi-utils";
import { formatUnits } from "ethers";

// Makes sure that BigNumber doesn't use exponential notation.
BigNumber.config({ EXPONENTIAL_AT: 100 });

/**
 * Converts token amount to format that can be easily displayed in the UI.
 * Tries to follow the same logic as Uniswap UI, that is, if the integer
 * part of the amount is more than 6 digits, it will be truncated.
 * Otherwise, it will be displayed with 6 (by default) significant digits.
 *
 * @param amount - token amount
 * @param significantDigits - number of significant digits to display
 * @returns formatted token amount
 */
export const formatAmount = (
  amount: string | number | bigint,
  options?: {
    significantDigits?: number;
    roundingMode?: BigNumber.RoundingMode;
  },
): string => {
  if (amount === "") {
    return "~";
  }

  const bigNumberAmount = BigNumber(amount.toString());
  const [integerPart, fractionalPart] = bigNumberAmount.toFixed().split(".");

  if (!integerPart) {
    throw new Error("Invalid amount");
  }

  if (!fractionalPart) {
    return integerPart;
  }

  if (integerPart.length > 6) return integerPart;

  // Format up to given number of significant digits
  const formattedAmount = BigNumber(
    bigNumberAmount.toPrecision(
      options?.significantDigits ?? 6,
      options?.roundingMode ?? BigNumber.ROUND_HALF_UP,
    ),
  ).toFormat();

  // Remove trailing zeros
  return removeTrailingZeros(formattedAmount);
};

export const formatUSDAmount = (amount: string | number | bigint): string => {
  if (amount === "") {
    return "~";
  }

  // First try to format the number with 2 decimal places.
  const formattedNumber = formatNumber(amount.toString());
  if (Number(formattedNumber) !== 0) return formattedNumber;

  // If the number has such a small value that it gets rounded to 0,
  // show first 2 significant digits.
  return formatAmount(amount, { significantDigits: 2 });
};

export const formatTokenUnits = (
  amount: string | number | bigint,
  tokenDecimals: number = 18,
  significantDigits?: number,
): string => {
  return formatAmount(formatUnits(amount, tokenDecimals), {
    significantDigits,
  });
};

export const getAmountToAssetDecimals = (
  amount: string | number,
  contractAddress: string | Address,
  chainId: string | ChainId,
) => {
  const chainIdParsed = ChainId.ofIntOrThrow(BigInt(chainId));
  const contractAddressParsed = Address.ofStringOrThrow(contractAddress);

  const asset = TOKEN_INFO_BY_CHAIN_ADDRESS.get(
    ChainAddress.of(chainIdParsed, contractAddressParsed),
  );

  if (!asset) {
    throw new Error(`Asset not found for ${chainId} ${contractAddress}`);
  }

  return new DefiUtils(amount).toFullDecimals(asset.decimals).toString();
};

export const getAssetInformation = (
  chainId: string | number | ChainId,
  contractAddress: string | Address,
) => {
  const chainIdParsed = ChainId.ofIntOrThrow(BigInt(chainId));
  const contractAddressParsed = Address.ofStringOrThrow(contractAddress);

  const asset = TOKEN_INFO_BY_CHAIN_ADDRESS.get(
    ChainAddress.of(chainIdParsed, contractAddressParsed),
  );

  if (!asset) {
    return {
      name: "Unknown",
      symbol: "Unknown",
      decimals: 18,
      address: Address.ofStringOrThrow(contractAddress),
      logoURI: undefined,
    };
  }

  return asset;
};
