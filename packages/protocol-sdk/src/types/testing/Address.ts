import fc, { Arbitrary } from "fast-check";
import { Address } from "../Address";

/**
 * Generates an arbitrary {@link Address}, shrinking towards
 * {@link Address.ZERO}.
 */
export function arbitraryAddress(): Arbitrary<Address> {
  return fc
    .hexaString({ minLength: 40, maxLength: 40 })
    .map((x) => Address.ofStringOrThrow(x));
}
