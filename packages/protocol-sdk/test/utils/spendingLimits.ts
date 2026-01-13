import { SpendingLimit } from "../../src";
import { Arbitrary } from "fast-check";
import fc from "fast-check";

export function createRandomSpendingLimits(amount: number): SpendingLimit[] {
  return Array.from({ length: amount }, () => createRandomSpendingLimit());
}
export function arbitrarySpendingLimit(): Arbitrary<SpendingLimit> {
  return fc.record({
    valueLimit: fc.bigInt({
      min: 0n,
      max: 100_000_000_000n,
    }),
    approvals: fc.bigInt({
      min: 0n,
      max: 10n,
    }),
    timePeriod: fc.constantFrom("Daily", "Weekly", "Monthly"),
  });
}
export function createRandomSpendingLimit(): SpendingLimit {
  return fc.sample(arbitrarySpendingLimit(), 1)[0];
}
