/** @fileoverview Common types for overriding function options. */

import { SafeCache } from "./singletons";
import { Address } from "./types/Address";

export type SuggestsPolicyManagerAddress = Readonly<{
  policyManagerAddress?: Address;
}>;

export type SuggestsSpendingLimitPolicyAddress = Readonly<{
  spendingLimitPolicyAddress?: Address;
}>;

export type SuggestsSafeCache = Readonly<{
  safeCache?: SafeCache;
}>;
