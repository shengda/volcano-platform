import { Arbitrary } from "fast-check";
import fc from "fast-check";
import { SwapLimit } from "../../src/policies/swap-limit-policy";
import { randomAddress } from "./random";

const addressArbitrary = fc.anything().map(() => randomAddress());

export function createRandomSwapLimits(amount: number): SwapLimit[] {
  return Array.from({ length: amount }, () => createRandomSwapLimit());
}
export function arbitrarySwapLimit(): Arbitrary<SwapLimit> {
  return fc.record({
    inputTokenAmount: fc.bigInt({
      min: 0n,
      max: 100_000_000_000n,
    }),
    outputToken: addressArbitrary,
    timePeriod: fc.constantFrom("Daily", "Weekly", "Monthly"),
  });
}
export function createRandomSwapLimit(): SwapLimit {
  return fc.sample(arbitrarySwapLimit(), 1)[0];
}
