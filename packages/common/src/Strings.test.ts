import { truncateString } from "./Strings";
import { describe, it, expect } from "vitest";

describe("Strings", () => {
  describe("truncate", () => {
    it.each([
      { input: ["foobar", 0], expected: "..." },
      { input: ["foobar", 1], expected: "f..." },
      { input: ["foobar", 5], expected: "fooba..." },
      { input: ["foobar", 6], expected: "foobar" },
    ] as const)("Static examples", ({ input: [str, buffer], expected }) => {
      const actual = truncateString(str, buffer);

      expect(actual).toEqual(expected);
    });
  });
});
