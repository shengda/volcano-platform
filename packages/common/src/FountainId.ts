import { Branded } from "./Brand";

/**
 * The format of a Fountain ID is a three-character prefix followed by an underscore
 * and a 16-character Crockford's base32-encoded string.
 */
export type FountainId<T extends string> = Branded<
  typeof FOUNTAIN_ID_BRAND,
  `${T}_${string}`
>;
const FOUNTAIN_ID_BRAND: unique symbol = Symbol("FountainId");

const isFountainId = <T extends string>(
  prefix: T,
  value: string,
): value is FountainId<T> => {
  if (prefix.length !== 3) return false;

  const idParts = value.split("_");
  if (idParts.length !== 2) return false;

  const allowedChars = "0123456789ABCDEFGHJKMNPQRSTUVWXYZ";
  const tester = new RegExp(`^${prefix}_[${allowedChars}]{16}$`);

  return tester.test(value);
};

const assertIsFountainId = <T extends string>(
  prefix: T,
  value: string,
): asserts value is FountainId<T> => {
  if (!isFountainId(prefix, value)) {
    throw new Error("Invalid Fountain ID");
  }
};

/** Static utilities for Fountain ID types. */
export const FountainId = {
  isFountainId,
  parseFountainId,
  assertIsFountainId,
} as const;

/**
 * Parse a string to Fountain ID.
 * @param value The string to create a Fountain ID from.
 * @returns The prefix and Fountain ID or throws if invalid.
 */
function parseFountainId<T extends string>(
  value: string,
): { prefix: T; id: FountainId<T> } {
  const idParts = value.split("_");
  if (idParts.length !== 2) throw new Error("Invalid Fountain ID");

  const prefix = idParts[0] as T;
  const id = idParts[1];

  if (!prefix || !id) throw new Error("Invalid Fountain ID");
  if (!isFountainId(prefix, value)) throw new Error("Invalid Fountain ID");

  return { prefix, id: value };
}
