import { PositiveInteger } from "@fountain/common/src/PositiveInteger";
import fc, { Arbitrary } from "fast-check";

/** Generates an arbitrary {@link PositiveInteger}. */
export function arbitraryPositiveInteger({
  max,
}: Readonly<{ max?: number }> = {}): Arbitrary<PositiveInteger> {
  return fc.integer({ min: 1, max: max }).map(PositiveInteger.ofNumberOrThrow);
}
