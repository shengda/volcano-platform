import { DefiUtils } from "defi-utils";

export const formatNumber = (
  number: number | string = 0,
  decimals = 2,
  roundingMode: DefiUtils.RoundingMode = DefiUtils.ROUND_DOWN,
): string => {
  if (decimals === 0) {
    const result = new DefiUtils(number)
      .toFixed(2, roundingMode)
      .replace(/\d(?=(\d{3})+\.)/g, "$&,");
    return result.slice(0, result.length - 3);
  }

  return new DefiUtils(number)
    .toFixed(decimals, roundingMode)
    .replace(/\d(?=(\d{3})+\.)/g, "$&,");
};

export const nFormatter = (
  value: DefiUtils.Value,
  decimals = 2,
  roundingMode: DefiUtils.RoundingMode = DefiUtils.ROUND_DOWN,
) => {
  const lookup = [
    { value: 1, symbol: "" },
    { value: 1e3, symbol: "K" },
    { value: 1e6, symbol: "M" },
    { value: 1e9, symbol: "B" },
    { value: 1e12, symbol: "T" },
    { value: 1e15, symbol: "Q" },
    { value: 1e18, symbol: "Z" },
  ];
  const rx = /\.0+$|(\.[0-9]*[1-9])0+$/;
  const item = lookup
    .slice()
    .reverse()
    .find((item) => {
      return new DefiUtils(value).isGreaterThanOrEqualTo(item.value);
    });

  return item
    ? new DefiUtils(new DefiUtils(value).dividedBy(item.value))
        .toSafeFixed(decimals, roundingMode)
        .replace(rx, "$1") + item.symbol
    : new DefiUtils(value).toSafeFixed(decimals, roundingMode);
};

export function isPotentialNumber(input: string): boolean {
  // Regular expression to match potential numbers including incomplete scientific notation
  const potentialNumberPattern = /^[+-]?(\d+(\.\d*)?|\.\d+)([Ee][+-]?\d*)?$/;
  return potentialNumberPattern.test(input);
}

export function isValidNumber(input: string): boolean {
  return !isNaN(Number(input));
}

export const removeTrailingZeros = (input: string): string => {
  return input.replace(/(\.\d*?[1-9])0+$|\.0+$/, "$1");
};
