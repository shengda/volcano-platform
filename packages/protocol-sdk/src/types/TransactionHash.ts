import { Branded, brand } from "@fountain/common/src/Brand";
import { startsWith } from "@fountain/common/src/Strings";
import { hexlify, isHexString } from "ethers";
import z from "zod";

/**
 * An EVM transaction hash, represented as a string of 32 hex bytes with a '0x'
 * prefix.
 */
export type TransactionHash = Branded<
  typeof TRANSACTION_HASH_BRAND,
  `0x${string}`
>;
const TRANSACTION_HASH_BRAND: unique symbol = Symbol("TransactionHash");

/** Static utilities for the {@link TransactionHash} type. */
export const TransactionHash = {
  /**
   * Parses the given string `s` into a `TransactionHash`, or returns
   * `undefined` if `s` is not a valid transaction hash format.
   *
   * Under the hood, this uses `ethers.hexlify` to parse a hash.
   */
  ofString,
  /**
   * Parses the given string `s` into a `TransactionHash`, or throws
   * if `s` is not a valid transaction hash format.
   */
  ofStringOrThrow,
  schema: z.string().transform<TransactionHash>((x, context) => {
    const result = TransactionHash.ofString(x);

    if (result === undefined) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        message: `Invalid transaction hash: ${x}`,
      });
      return z.NEVER;
    }

    return result;
  }),
} as const;

function ofString(input: string): TransactionHash | undefined {
  // Coerce input into hex string
  let s = input;
  if (!startsWith("0x", s)) s = `0x${s}`;

  // Check that the remainder of the hex string is valid
  if (!isHexString(s, 32)) return undefined;

  // Narrow type and convert to a `TransactionHash`
  const hash = hexlify(s);
  if (!startsWith("0x", hash)) return undefined;
  return brand(TRANSACTION_HASH_BRAND, hash);
}

function ofStringOrThrow(input: string): TransactionHash {
  const h = ofString(input);
  if (h === undefined) {
    throw new Error(`Invalid transaction hash: ${input}`);
  }
  return h;
}
