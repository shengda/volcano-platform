import {
  PolicyRules,
  TransferControlPolicy,
  AllowlistPolicy,
  getAllDelegates,
  getAllDestinations,
  getAllSpendingLimits,
  getAllSwapLimits,
} from "@fountain/protocol-sdk";
import { getSafeGroupIds } from "@fountain/protocol-sdk/src/indexing/groups/getSafeGroupIds";
import { getAllAllowlistPolicies } from "@fountain/protocol-sdk/src/indexing/policies/getAllowlistPolicies";
import { SwapPolicy } from "@fountain/protocol-sdk/src/policies/swap-limit-policy";
import { Address } from "@fountain/protocol-sdk/src/types/Address";
import { ChainId } from "@fountain/protocol-sdk/src/types/ChainId";

export async function getPolicyRules(
  chainId: ChainId,
  safeAddress: Address,
  _groupIds?: string[],
): Promise<PolicyRules[]> {
  const groupIds = _groupIds || (await getSafeGroupIds(safeAddress, chainId));
  const policyRules: PolicyRules[] = [];
  for (const groupId of groupIds) {
    const policyRule = await getPolicyRule(chainId, groupId);
    policyRules.push(policyRule);
  }
  return policyRules;
}

export const getPolicyRule = async (
  chainId: ChainId,
  groupId: string,
): Promise<PolicyRules> => {
  const delegates = await getAllDelegates(groupId, chainId);

  const transferControls = await getTransferControls(chainId, groupId);
  const allowlistPolicies = await getAllowlistPolicies(chainId, groupId);
  const swapPolicies = await getSwapPolicies(chainId, groupId);

  return {
    groupId,
    delegates,
    transferControls,
    allowlistPolicies,
    swapPolicies,
  };
};

export const getTransferControls = async (
  chainId: ChainId,
  groupId: string,
): Promise<TransferControlPolicy[]> => {
  const allSpendingLimits = await getAllSpendingLimits(groupId, chainId);
  const transferControls: TransferControlPolicy[] = [];
  for (const [tokenAddress, spendingLimits] of allSpendingLimits.entries()) {
    const destinations = await getAllDestinations(
      groupId,
      tokenAddress,
      chainId,
    );
    transferControls.push({
      tokenAddress: tokenAddress,
      destinations: [...destinations],
      spendingLimits: [...spendingLimits],
    });
  }
  return transferControls;
};

export const getAllowlistPolicies = async (
  chainId: ChainId,
  groupId: string,
): Promise<AllowlistPolicy[]> => {
  const allAllowlistPolicies = await getAllAllowlistPolicies(groupId, chainId);
  return [...allAllowlistPolicies.values()];
};

export const getSwapPolicies = async (
  chainId: ChainId,
  groupId: string,
): Promise<SwapPolicy[]> => {
  const swapLimitsByToken = await getAllSwapLimits(groupId, chainId);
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

  return swapPolicies;
};
