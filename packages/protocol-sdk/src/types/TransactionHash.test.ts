import * as fc from "fast-check";
import { describe, it, expect } from "vitest";
import { TransactionHash } from "./TransactionHash";

function arbitraryMixedCaseHexa(): fc.Arbitrary<string> {
  return fc.hexa().chain((lowerHex) =>
    fc.boolean().map((upper) => {
      if (!upper) return lowerHex;

      return lowerHex.toUpperCase();
    }),
  );
}

describe("TransactionHash", () => {
  describe("ofString", () => {
    // Technically this test can flake if a valid ETH address is ever generated,
    // but that would be extremely unlikely.
    it("Returns undefined for invalid inputs", () => {
      return fc.assert(
        fc.property(fc.string(), (invalidString: string) => {
          expect(TransactionHash.ofString(invalidString)).toBeUndefined();
        }),
      );
    });

    it("Returns an '0x'-prefixed hash", () => {
      return fc.assert(
        fc.property(
          fc
            .stringOf(arbitraryMixedCaseHexa(), {
              minLength: 64,
              maxLength: 64,
            })
            .map((x) => `0x${x}`),
          (lowercaseHash) => {
            expect(TransactionHash.ofString(lowercaseHash)).not.toBeUndefined();
          },
        ),
      );
    });

    it("Returns an unprefixed hash", () => {
      return fc.assert(
        fc.property(
          fc.stringOf(arbitraryMixedCaseHexa(), {
            minLength: 64,
            maxLength: 64,
          }),
          (lowercaseHash) => {
            expect(TransactionHash.ofString(lowercaseHash)).not.toBeUndefined();
          },
        ),
      );
    });
  });
});
