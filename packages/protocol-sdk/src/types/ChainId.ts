import { Branded, brand } from "@fountain/common/src/Brand";

/**
 * The ID of a blockchain.
 * For simplicity, a {@link ChainId} must be a nonnegative integer.
 */
export type ChainId = Branded<typeof CHAIN_ID_BRAND, string>;
const CHAIN_ID_BRAND: unique symbol = Symbol("ChainId");

/** Static utilities for the {@link ChainId} type. */
export const ChainId = {
  ANY_CHAIN_ID: ofIntOrThrow(0n),
  ETH_MAINNET: ofIntOrThrow(1n),
  /** The Goerli blockchain's ID. */
  ETH_GOERLI: ofIntOrThrow(5n),
  /** The Sepolia blockchain's ID. */
  ETH_SEPOLIA: ofIntOrThrow(11155111n),
  /** The Base mainnet blockchain's ID. */
  BASE_MAINNET: ofIntOrThrow(8453n),
  /** The Arbitrum mainnet blockchain's ID. */
  ARBITRUM_MAINNET: ofIntOrThrow(42161n),
  /**
   * Parses `n` to a {@link ChainId}, or returns `undefined` if it cannot be
   * parsed in this way.
   *
   * For simplicity, a {@link ChainId} must be a nonnegative bigint.
   */
  ofInt,
  /**
   * Parses `n` to a {@link ChainId}, or throws if it cannot be
   * parsed in this way. Generally this should only be used for parsing
   * constants, or in tests.
   *
   * For simplicity, a {@link ChainId} must be a nonnegative bigint.
   */
  ofIntOrThrow,
  /**
   * Parses `s` to a {@link ChainId}, or returns `undefined` if it cannot be
   * parsed in this way.
   */
  ofString,
  /**
   * Parses `s` to a {@link ChainId}, or throws if it cannot be parsed in this
   * way.
   */
  ofStringOrThrow,
} as const;

function ofInt(n: bigint): ChainId | undefined {
  if (n < 0n) return undefined;

  return brand(CHAIN_ID_BRAND, n.toString());
}

function ofString(s: string): ChainId | undefined {
  if (s === "") return undefined;

  try {
    return ofInt(BigInt(s));
  } catch {
    return undefined;
  }
}

function ofIntOrThrow(n: bigint): ChainId {
  const chainId = ofInt(n);

  if (chainId === undefined) {
    throw new Error("Invalid Chain ID!");
  }

  return chainId;
}

function ofStringOrThrow(s: string): ChainId {
  const chainId = ofString(s);

  if (chainId === undefined) {
    throw new Error("Invalid Chain ID!");
  }

  return chainId;
}
