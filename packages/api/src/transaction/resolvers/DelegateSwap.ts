import type { DelegateSwapResolvers } from "./../../graphql/generated/types.generated";
import { DelegateTransaction } from "./DelegateTransaction";
import { getRecommendedSwapPolicy } from "@fountain/drizzle/src/transaction/util/getRecommendedPolicy";

export const DelegateSwap: DelegateSwapResolvers = {
  ...DelegateTransaction,
  async recommendedPolicy({
    chainId,
    safeAddress,
    delegateAddress,
    swap: { buyToken, sellToken, buyAmount, sellAmount },
  }) {
    const policy = await getRecommendedSwapPolicy({
      chainId,
      safeAddress,
      delegateAddress,
      buyToken,
      sellToken,
      buyAmount,
      sellAmount,
    });

    if (policy === undefined) {
      throw new Error("No policy rule found for the delegate");
    }

    return {
      groupId: policy.recommendedPolicy.groupId,
      delegates: [...policy.recommendedPolicy.delegates],
      transferControls: [...policy.recommendedPolicy.transferControls],
      allowlistPolicies: [...policy.recommendedPolicy.allowlistPolicies],
      swapPolicies: [...policy.recommendedPolicy.swapPolicies],
    };
  },
};
