import { getSafeById } from "../../../safe/resolvers/Query/safe";
import type { QueryResolvers } from "./../../../graphql/generated/types.generated";
import { assertOrganizationAccess } from "@fountain/drizzle/src/organization/controllers/orgAccess";
import { getNextTransactionIndex } from "@fountain/drizzle/src/transaction/database/getNextTransactionIndex";
import { getRecommendedPolicyForType } from "@fountain/drizzle/src/transaction/util/getRecommendedPolicy";
import { NO_SAFE_AT_ADDRESS, SafeCache } from "@fountain/protocol-sdk";
import { Address } from "@fountain/protocol-sdk/src/types/Address";

export const recommendedPolicyDelegateSwap: NonNullable<
  QueryResolvers["recommendedPolicyDelegateSwap"]
> = async (_parent, { input }, { authInfo }) => {
  if (!authInfo?.user) throw new Error("Unauthenticated");

  const dbSafe = await getSafeById(input.safeId);
  assertOrganizationAccess(authInfo.user, dbSafe.organizationId);

  const safeAddress = Address.ofString(dbSafe.address);
  if (safeAddress === undefined) throw new Error("Invalid address");

  const chainId = dbSafe.chainId;

  const safeInstance = await SafeCache.INSTANCE.getOrFetchSafe(
    chainId,
    safeAddress,
  );
  if (safeInstance === NO_SAFE_AT_ADDRESS) {
    throw new Error("No safe found at address");
  }

  const policy = await getRecommendedPolicyForType({
    __typename: "DelegateSwap",
    chainId: chainId,
    safeAddress: safeAddress,
    delegateAddress: input.delegateAddress,
    swap: {
      sellToken: input.sellToken,
      buyToken: input.buyToken,
      sellAmount: input.sellAmount,
      buyAmount: input.buyAmount,
    },
  });

  if (policy === undefined) {
    throw new Error("No policy rule found for the delegate");
  }

  const nextTransactionIndex = await getNextTransactionIndex({
    safeId: dbSafe.id,
    delegate: input.delegateAddress,
  });

  const relevantSwapPolicies = policy.recommendedPolicy.swapPolicies.filter(
    (policy) =>
      policy.inputToken === input.sellToken &&
      policy.swapLimits.some((limit) => limit.outputToken === input.buyToken),
  );

  return {
    policyRules: {
      groupId: policy.recommendedPolicy.groupId,
      delegates: [...policy.recommendedPolicy.delegates],
      transferControls: [...policy.recommendedPolicy.transferControls],
      allowlistPolicies: [...policy.recommendedPolicy.allowlistPolicies],
      swapPolicies: relevantSwapPolicies,
    },
    nextTransactionIndex: BigInt(nextTransactionIndex),
    approvalThreshold: policy.confirmationsRequired,
  };
};
