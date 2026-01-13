import * as fc from "fast-check";
import { expect, describe, it } from "vitest";
import { CACHE_MISS, SafeCache } from "../../src/singletons/safe";
import { arbitraryAddress } from "../../src/types/testing/Address";
import { arbitraryChainId } from "../../src/types/testing/ChainId";

describe("Safe Singleton", () => {
  describe("getCachedSafe", () => {
    it("Returns `CACHE_MISS` when a safe is not cached", () => {
      fc.assert(
        fc.property(
          arbitraryAddress(),
          arbitraryChainId(),
          (address, chainId) => {
            const subject = new SafeCache();

            const actual = subject.getCachedSafe(chainId, address);

            expect(actual).toBe(CACHE_MISS);
          },
        ),
      );
    });
  });
});
