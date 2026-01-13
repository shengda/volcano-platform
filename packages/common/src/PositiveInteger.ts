import { Branded, brand } from "./Brand";

export type PositiveInteger = Branded<typeof POSITIVE_INTEGER_BRAND, number>;
const POSITIVE_INTEGER_BRAND: unique symbol = Symbol("PositiveInteger");

export const PositiveInteger = {
  /**
   * Checks that `n` is a positive integer, returning a {@link PositiveInteger}
   * if it is, or `undefined` if it is not.
   */
  ofNumber(n: number | bigint): PositiveInteger | undefined {
    if (typeof n === "bigint") {
      if (n <= 0n) return undefined;
      if (n >= BigInt(Number.MAX_SAFE_INTEGER)) return undefined;

      return brand(POSITIVE_INTEGER_BRAND, Number(n));
    }

    if (!Number.isInteger(n)) return undefined;
    if (n <= 0) return undefined;

    return brand(POSITIVE_INTEGER_BRAND, n);
  },
  /**
   * Checks that `n` is a positive integer, returning a {@link PositiveInteger}
   * if it is, or throwing an `Error` if it is not.
   */
  ofNumberOrThrow(n: number | bigint): PositiveInteger {
    const p = PositiveInteger.ofNumber(n);
    if (p === undefined) {
      throw new Error(`Cannot create positive integer from number: ${n}`);
    }
    return p;
  },
} as const;
