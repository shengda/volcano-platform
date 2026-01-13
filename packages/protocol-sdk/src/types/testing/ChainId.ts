import fc, { Arbitrary } from "fast-check";
import { ChainId } from "../ChainId";

/** Generates an arbitrary {@link ChainId}, shrinking towards `1`. */
export function arbitraryChainId(): Arbitrary<ChainId> {
  return fc.bigInt({ min: 1n }).map(ChainId.ofIntOrThrow);
}
