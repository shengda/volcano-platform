import * as fc from "fast-check";
import { describe, it, expect } from "vitest";
import { Address } from "./Address";

describe("Address", () => {
  describe("ofString", () => {
    // Technically this test can flake if a valid ETH address is ever generated,
    // but that would be extremely unlikely.
    it("Returns undefined for invalid inputs", () => {
      return fc.assert(
        fc.property(fc.string(), (invalidString: string) => {
          expect(Address.ofString(invalidString)).toBeUndefined();
        }),
      );
    });

    it("Returns a parsed address for lowercase inputs", () => {
      return fc.assert(
        fc.property(
          fc.hexaString({ minLength: 40, maxLength: 40 }).map((x) => `0x${x}`),
          (lowercaseAddress) => {
            expect(Address.ofString(lowercaseAddress)).not.toBeUndefined();
          },
        ),
      );
    });

    it("Returns a parsed lowercase address with no '0x' prefix", () => {
      return fc.assert(
        fc.property(
          fc.hexaString({ minLength: 40, maxLength: 40 }),
          (lowercaseAddress) => {
            expect(Address.ofString(lowercaseAddress)).not.toBeUndefined();
          },
        ),
      );
    });

    it.each(["0x8Ba1f109551bD432803012645Ac136ddd64DBA72"])(
      "Returns undefined for invalid mixed-case inputs",
      (invalidAddress) => {
        expect(Address.ofString(invalidAddress)).toBeUndefined();
      },
    );

    it.each([
      "0x8ba1f109551bD432803012645Ac136ddd64DBA72",
      "0x0Ac1dF02185025F65202660F8167210A80dD5086",
    ])("Returns the address for valid mixed-case inputs", (address) => {
      expect(Address.ofString(address)).toBe(address);
    });

    it.each([
      "8ba1f109551bD432803012645Ac136ddd64DBA72",
      "0Ac1dF02185025F65202660F8167210A80dD5086",
    ])(
      "Returns a prefixed address for valid unprefixed mixed-case inputs",
      (address) => {
        expect(Address.ofString(address)).toEqual(`0x${address}`);
      },
    );
  });
});
