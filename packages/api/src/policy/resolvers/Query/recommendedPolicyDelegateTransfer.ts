import { getSafeById } from "../../../safe/resolvers/Query/safe";
import type { QueryResolvers } from "./../../../graphql/generated/types.generated";
import { assertOrganizationAccess } from "@fountain/drizzle/src/organization/controllers/orgAccess";
import { getSafeByAddress } from "@fountain/drizzle/src/safe/database/getSafeByAddress";
import { getNextTransactionIndex } from "@fountain/drizzle/src/transaction/database/getNextTransactionIndex";
import { getRecommendedTransferPolicy } from "@fountain/drizzle/src/transaction/util/getRecommendedPolicy";
import { getOrgWalletByAddress } from "@fountain/drizzle/src/wallet/database/getWallet";
import { SafeCache, NO_SAFE_AT_ADDRESS } from "@fountain/protocol-sdk";
import { Address } from "@fountain/protocol-sdk/src/types/Address";

export const recommendedPolicyDelegateTransfer: NonNullable<
  QueryResolvers["recommendedPolicyDelegateTransfer"]
> = async (_parent, { input }, { authInfo }) => {
  if (!authInfo?.user) throw new Error("Unauthenticated");

  const dbSafe = await getSafeById(input.safeId);
  assertOrganizationAccess(authInfo.user, dbSafe.organizationId);

  const wallet = await getOrgWalletByAddress(
    dbSafe.organizationId,
    input.toAddress,
  );
  if (!wallet) {
    const safe = await getSafeByAddress(input.toAddress, dbSafe.organizationId);
    if (!safe) throw new Error("Wallet not found");
  }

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

  const policy = await getRecommendedTransferPolicy({
    chainId: chainId,
    safeAddress: safeAddress,
    delegateAddress: input.delegateAddress,
    tokenAddress: input.contractAddress,
    toAddress: input.toAddress,
    spendAmount: input.amount,
  });

  if (policy === undefined) {
    throw new Error("No policy rule found for the delegate");
  }

  const nextTransactionIndex = await getNextTransactionIndex({
    safeId: dbSafe.id,
    delegate: input.delegateAddress,
  });

  return {
    policyRules: {
      groupId: policy.recommendedPolicy.groupId,
      delegates: [...policy.recommendedPolicy.delegates],
      transferControls: [...policy.recommendedPolicy.transferControls],
      allowlistPolicies: [...policy.recommendedPolicy.allowlistPolicies],
      swapPolicies: [...policy.recommendedPolicy.swapPolicies],
    },
    nextTransactionIndex: BigInt(nextTransactionIndex),
    approvalThreshold: policy.confirmationsRequired,
  };
};
