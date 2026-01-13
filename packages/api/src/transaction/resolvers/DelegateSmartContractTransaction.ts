import type { DelegateSmartContractTransactionResolvers } from "./../../graphql/generated/types.generated";
import { DelegateTransaction } from "./DelegateTransaction";
import { getRecommendedSmartContractTransactionPolicy } from "@fountain/drizzle/src/transaction/util/getRecommendedPolicy";

export const DelegateSmartContractTransaction: DelegateSmartContractTransactionResolvers =
  {
    ...DelegateTransaction,
    async recommendedPolicy({ chainId, safeAddress, delegateAddress, txData }) {
      const policy = await getRecommendedSmartContractTransactionPolicy({
        chainId,
        safeAddress,
        delegateAddress,
        contractAddress: txData.to,
        data: txData.data,
        value: txData.value,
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
