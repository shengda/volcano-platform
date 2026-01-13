import type { DelegateTransferResolvers } from "./../../graphql/generated/types.generated";
import { DelegateTransaction } from "./DelegateTransaction";
import { getRecommendedTransferPolicy } from "@fountain/drizzle/src/transaction/util/getRecommendedPolicy";

export const DelegateTransfer: DelegateTransferResolvers = {
  ...DelegateTransaction,
  async recommendedPolicy({
    chainId,
    safeAddress,
    delegateAddress,
    transfer: { toAddress, tokenAddress, amount },
  }) {
    const policy = await getRecommendedTransferPolicy({
      chainId,
      safeAddress,
      delegateAddress,
      tokenAddress,
      toAddress,
      spendAmount: amount,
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
