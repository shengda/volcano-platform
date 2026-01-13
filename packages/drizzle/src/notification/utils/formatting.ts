import { BigNumber } from "bignumber.js";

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
  const formattedAmount = bigNumberAmount.toPrecision(
    options?.significantDigits ?? 6,
    options?.roundingMode ?? BigNumber.ROUND_HALF_UP,
  );

  // Remove trailing zeros
  return formattedAmount.replace(/(\.\d*?[1-9])0+$/, "$1");
};

export const truncate = (str: string | null, buffer = 6) => {
  if (!str) return "";
  if (str.length <= buffer * 2) {
    return str;
  }
  return `${str.slice(0, buffer)}...${str.slice(-buffer + 2)}`;
};
