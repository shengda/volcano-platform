import { requireNotNullish } from "@fountain/common/src/Undefined";
import {
  PolicyRules,
  TransferControlPolicy,
  getAllSpendingLimitsBulk,
  getAllDestinationsBulk,
} from "@fountain/protocol-sdk";
import { getAllDelegatesBulk } from "@fountain/protocol-sdk/src/indexing/delegates/getDelegatesBulk";
import { getSafeGroupIds } from "@fountain/protocol-sdk/src/indexing/groups/getSafeGroupIds";
import { getAllAllowlistPoliciesBulk } from "@fountain/protocol-sdk/src/indexing/policies/getAllowlistPoliciesBulk";
import { getAllSwapLimitsBulk } from "@fountain/protocol-sdk/src/indexing/swapLimits/getSwapLimitsBulk";
import { SwapPolicy } from "@fountain/protocol-sdk/src/policies/swap-limit-policy";
import { Address } from "@fountain/protocol-sdk/src/types/Address";
import { ChainId } from "@fountain/protocol-sdk/src/types/ChainId";

export async function getPolicyRulesBulkWithSafeBackup({
  chainId,
  safeAddress,
  groupIds: _groupIds,
}: {
  chainId: ChainId;
  safeAddress?: Address;
  groupIds?: string[];
}): Promise<PolicyRules[]> {
  let groupIds = _groupIds;
  if (!groupIds) {
    groupIds = await getSafeGroupIds(requireNotNullish(safeAddress), chainId);
  }

  return await getPolicyRulesBulk({ chainId, groupIds });
}

export const getPolicyRulesBulk = async ({
  chainId,
  groupIds,
}: {
  chainId: ChainId;
  groupIds: readonly string[];
}): Promise<PolicyRules[]> => {
  const delegatesByGroupId = await getAllDelegatesBulk(groupIds, chainId);

  const transferControlsByGroupId = await getTransferControls(
    chainId,
    groupIds,
  );
  const allowlistPoliciesByGroupId = await getAllAllowlistPoliciesBulk(
    groupIds,
    chainId,
  );
  const swapPoliciesByGroupId = await getSwapPolicies(chainId, groupIds);

  const policyRules: PolicyRules[] = [];
  for (let i = 0; i < groupIds.length; i++) {
    const groupId = groupIds[i];
    if (!groupId) {
      continue;
    }
    const delegates = delegatesByGroupId.get(groupId);
    const transferControls = transferControlsByGroupId.get(groupId);
    const allowlistPolicies = allowlistPoliciesByGroupId.get(groupId);
    const swapPolicies = swapPoliciesByGroupId.get(groupId);

    policyRules.push({
      groupId,
      delegates: delegates ?? [],
      transferControls: transferControls ?? [],
      allowlistPolicies: allowlistPolicies
        ? [...allowlistPolicies.values()].flat()
        : [],
      swapPolicies: swapPolicies ?? [],
    });
  }

  return policyRules;
};

export const getTransferControls = async (
  chainId: ChainId,
  groupIds: readonly string[],
): Promise<Map<string, TransferControlPolicy[]>> => {
  const allSpendingLimitsByChainId = await getAllSpendingLimitsBulk(
    groupIds,
    chainId,
  );

  const allTokens = Array.from(allSpendingLimitsByChainId.values())
    .map((tokenAllowances) => Array.from(tokenAllowances.keys()))
    .flat();
  const groupIdsToTokensToDestinations = await getAllDestinationsBulk(
    groupIds,
    allTokens,
    chainId,
  );
  const transferControlsByGroupId = new Map<string, TransferControlPolicy[]>();
  for (const [
    groupId,
    allSpendingLimits,
  ] of allSpendingLimitsByChainId.entries()) {
    const destinationsByToken = groupIdsToTokensToDestinations.get(groupId);
    const transferControls: TransferControlPolicy[] = [];
    for (const [tokenAddress, spendingLimits] of allSpendingLimits.entries()) {
      const destinations = destinationsByToken?.get(tokenAddress.toLowerCase());
      transferControls.push({
        tokenAddress: tokenAddress,
        destinations: [...(destinations ?? [])],
        spendingLimits: [...spendingLimits],
      });
    }
    transferControlsByGroupId.set(groupId, transferControls);
  }

  return transferControlsByGroupId;
};

export const getSwapPolicies = async (
  chainId: ChainId,
  groupIds: readonly string[],
): Promise<Map<string, SwapPolicy[]>> => {
  const groupIdToSwapLimitsByToken = await getAllSwapLimitsBulk(
    groupIds,
    chainId,
  );
  const swapPoliciesByGroupId = new Map<string, SwapPolicy[]>();
  for (const [groupId, swapLimitsByToken] of groupIdToSwapLimitsByToken) {
    const swapPolicies: SwapPolicy[] = [];

    // Order is reversed so that in the UI the order of tokens in trading pair,
    // that is inputToken and outputToken, is more likely to be the same as the
    // one defined originally by the user. The original order cannot be preserved
    // if the same token appeared once as inputToken and once as outputToken.
    for (const [inputToken, swapLimits] of Array.from(
      swapLimitsByToken.entries(),
    ).reverse()) {
      swapPolicies.push({
        inputToken,
        swapLimits,
      });
    }
    swapPoliciesByGroupId.set(groupId, swapPolicies);
  }

  return swapPoliciesByGroupId;
};
