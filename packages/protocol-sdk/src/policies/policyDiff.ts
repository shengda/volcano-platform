import _ from "lodash";
import { getAllDelegates } from "../indexing/delegates/getDelegates";
import { PolicyChange, getAllGroupPolicyAccess, getContractAddress } from "..";
import { getSafeGroupIds } from "../indexing/groups/getSafeGroupIds";
import { randomBytesHex } from "@fountain/solidity";
import { isGroupEditor } from "../indexing/isGroupEditor";
import { getAllDestinations } from "../indexing/destinations/getDestinations";
import {
  ADD_DELEGATES_TO_GROUP_POLICY_TAG,
  ADD_GROUP_POLICY_ACCESS_POLICY_TAG,
  ADD_GROUP_TO_SAFE_POLICY_TAG,
  AddDelegatesToGroup,
  INITIALIZE_EDITOR_POLICY_TAG,
  PolicyRules,
  REMOVE_DELEGATES_FROM_GROUP_POLICY_TAG,
  REMOVE_GROUP_FROM_SAFE_POLICY_TAG,
  RemoveDelegatesFromGroup,
} from "./policy-manager/types";
import {
  ADD_DESTINATIONS_POLICY_TAG,
  ADD_SPENDING_LIMITS_POLICY_TAG,
  AddDestinations,
  AddSpendingLimits,
  REMOVE_DESTINATIONS_POLICY_TAG,
  RemoveDestinations,
  SpendingLimit,
  TransferControlPolicy,
} from "./spending-limit-policy/types";

import { Address } from "../types/Address";
import { ChainId } from "../types/ChainId";
import {
  ALLOW_ALL_VALUE,
  AllowlistPolicy,
  DEACTIVATED_VALUE,
  FunctionAccessComparator,
  SET_ACCESS_LIST_POLICY_TAG,
  SET_CONTRACT_ACCESS_POLICY_TAG,
  SetAccessList,
  SetContractAccess,
} from "./allowlist-policy";
import { getAllAllowlistPolicies } from "../indexing/policies/getAllowlistPolicies";
import {
  ADD_SWAP_LIMITS_POLICY_TAG,
  AddSwapLimits,
  SwapLimitComparator,
  SwapPolicy,
} from "./swap-limit-policy";
import { getAllSpendingLimits } from "../indexing/spendingLimits/getSpendingLimits";
import { getAllSwapLimits } from "../indexing/swapLimits/getSwapLimits";

function filterAddressListChanges(
  onChainList: readonly Address[],
  newUpdateList: readonly Address[],
): { deletedItems: Address[]; addedItems: Address[] } {
  // find all the deleted addresses using onchain as the source of truth
  const deletedItems = onChainList.filter((onChainAddress) => {
    const addressExists = newUpdateList.find(
      (address) => address === onChainAddress,
    );
    return !addressExists;
  });

  // find all the added addresses using onchain as the source of truth
  const addedItems = newUpdateList.filter((onChainAddress) => {
    const addressExists = onChainList.find(
      (address) => address === onChainAddress,
    );
    return !addressExists;
  });

  return { deletedItems, addedItems };
}

const findSpendingPoliciesDiff = async (
  groupId: string,
  chainId: ChainId,
  transferControls: readonly TransferControlPolicy[],
): Promise<(AddSpendingLimits | AddDestinations | RemoveDestinations)[]> => {
  const addedDestinations: AddDestinations[] = [];
  const removedDestinations: RemoveDestinations[] = [];
  const addedSpendingLimits: AddSpendingLimits[] = [];

  const onChainSpendingLimits = await getAllSpendingLimits(groupId, chainId);
  // get the token addresses that are not included in the policyRule.transferControls
  // but are on chain
  let removedTokenAddresses: Address[] = [];
  // special case: if there are no transfer controls, we need to remove all destinations and spending limits iff they exist
  if (transferControls.length === 0) {
    for (const tokenAddress of onChainSpendingLimits.keys()) {
      removedTokenAddresses.push(tokenAddress);
    }
  } else {
    // otherwise just check what is on chain vs off chain and remove any token addresses that are not in the policyRule.transferControls
    removedTokenAddresses = [...onChainSpendingLimits.keys()].filter(
      (address) => {
        return (
          transferControls.find(
            (control) =>
              control.tokenAddress === Address.ofStringOrThrow(address),
          ) === undefined
        );
      },
    );
  }
  for (const tokenAddress of removedTokenAddresses) {
    const onChainDestinations: readonly Address[] = await getAllDestinations(
      groupId,
      tokenAddress,
      chainId,
    );
    removedDestinations.push({
      type: REMOVE_DESTINATIONS_POLICY_TAG,
      groupId,
      token: tokenAddress,
      destinations: onChainDestinations,
    });
    addedSpendingLimits.push({
      type: ADD_SPENDING_LIMITS_POLICY_TAG,
      groupId,
      token: tokenAddress,
      limits: [],
    });
  }

  // transfer control changes
  // for loop through all transfer policies in policyRule.transferControls, which are of type TransferControlPolicy
  for (const transferControl of transferControls) {
    const tokenAddress = transferControl.tokenAddress;
    const destinations = transferControl.destinations;
    const spendingLimits = transferControl.spendingLimits;

    // first process spending limits

    const sortedSpendingLimits = spendingLimits.toSorted(
      SpendingLimit.comparator,
    );
    const onChainSpendingLimitsForToken =
      onChainSpendingLimits.get(tokenAddress);

    if (!_.isEqual(sortedSpendingLimits, onChainSpendingLimitsForToken)) {
      addedSpendingLimits.push({
        type: ADD_SPENDING_LIMITS_POLICY_TAG,
        groupId,
        token: tokenAddress,
        limits: sortedSpendingLimits,
      });
    }

    // then process destinations
    const onChainDestinations: readonly Address[] = await getAllDestinations(
      groupId,
      tokenAddress,
      chainId,
    );

    const { deletedItems, addedItems } = filterAddressListChanges(
      onChainDestinations,
      destinations || [],
    );

    if (addedItems.length > 0) {
      addedDestinations.push({
        type: ADD_DESTINATIONS_POLICY_TAG,
        groupId,
        token: tokenAddress,
        destinations: addedItems,
      });
    }

    if (deletedItems.length > 0) {
      removedDestinations.push({
        type: REMOVE_DESTINATIONS_POLICY_TAG,
        groupId,
        token: tokenAddress,
        destinations: deletedItems,
      });
    }
  }

  return [...addedDestinations, ...removedDestinations, ...addedSpendingLimits];
};

const findAllowlistPoliciesDiff = async (
  groupId: string,
  chainId: ChainId,
  allowlistPolicies: readonly AllowlistPolicy[],
): Promise<(SetAccessList | SetContractAccess)[]> => {
  const setAccessList: SetAccessList[] = [];
  const setContractAccess: SetContractAccess[] = [];

  const onChainAllowlistPolicies = await getAllAllowlistPolicies(
    groupId,
    chainId,
  );
  const proposedAllowlistPolicies = new Map<Address, AllowlistPolicy>();
  if (allowlistPolicies) {
    for (const allowlistPolicy of allowlistPolicies) {
      proposedAllowlistPolicies.set(allowlistPolicy.target, {
        ...allowlistPolicy,
        functionAccesses: allowlistPolicy.functionAccesses.toSorted(
          FunctionAccessComparator,
        ),
      });
    }
  }
  // If a target exists on-chain but does not exist in proposal, it's deactivated
  for (const target of onChainAllowlistPolicies.keys()) {
    if (!proposedAllowlistPolicies.has(target)) {
      setContractAccess.push({
        type: SET_CONTRACT_ACCESS_POLICY_TAG,
        groupId,
        target,
        allowed: false,
      });
    }
  }
  // If a proposed policy differs from on-chain, update it
  for (const target of proposedAllowlistPolicies.keys()) {
    if (
      onChainAllowlistPolicies.get(target)?.policyHash ===
      proposedAllowlistPolicies.get(target)?.policyHash
    )
      continue;
    const allowlistPolicy = proposedAllowlistPolicies.get(target)!;
    if (allowlistPolicy.policyHash === ALLOW_ALL_VALUE) {
      setContractAccess.push({
        type: SET_CONTRACT_ACCESS_POLICY_TAG,
        groupId,
        target,
        allowed: true,
      });
    } else if (allowlistPolicy.policyHash === DEACTIVATED_VALUE) {
      setContractAccess.push({
        type: SET_CONTRACT_ACCESS_POLICY_TAG,
        groupId,
        target,
        allowed: false,
      });
    } else {
      setAccessList.push({
        type: SET_ACCESS_LIST_POLICY_TAG,
        groupId,
        target,
        functionAccesses: allowlistPolicy.functionAccesses.toSorted(
          FunctionAccessComparator,
        ),
      });
    }
  }

  return [...setAccessList, ...setContractAccess];
};

const findSwapPoliciesDiff = async (
  groupId: string,
  chainId: ChainId,
  swapPolicies: readonly SwapPolicy[],
): Promise<AddSwapLimits[]> => {
  const addedSwapLimits: AddSwapLimits[] = [];

  const onChainSwapLimits = await getAllSwapLimits(groupId, chainId);
  const swapPoliciesByInputToken = _.keyBy(
    swapPolicies,
    (policy) => policy.inputToken,
  );

  // Remove on-chain swap policies that are not included in the new policy
  let removedInputTokens: Address[];
  if (swapPolicies.length === 0) {
    removedInputTokens = [...onChainSwapLimits.keys()];
  } else {
    removedInputTokens = [
      ...Array.from(onChainSwapLimits.keys()).filter(
        (inputToken) => !swapPoliciesByInputToken[inputToken],
      ),
    ];
  }

  for (const inputToken of removedInputTokens) {
    addedSwapLimits.push({
      type: ADD_SWAP_LIMITS_POLICY_TAG,
      groupId,
      inputToken,
      limits: [],
    });
  }

  // Add new or update existing swap policies
  for (const swapPolicy of swapPolicies) {
    if (!swapPolicy.swapLimits.length) {
      throw new Error("Swap policy must have at least one swap limit");
    }

    // On-chain swap limits are already sorted
    const onChainSwapLimitsForAsset =
      onChainSwapLimits.get(swapPolicy.inputToken) ?? [];
    const sortedNewSwapLimits =
      swapPolicy.swapLimits.toSorted(SwapLimitComparator);

    if (!_.isEqual(sortedNewSwapLimits, onChainSwapLimitsForAsset)) {
      addedSwapLimits.push({
        type: ADD_SWAP_LIMITS_POLICY_TAG,
        groupId,
        inputToken: swapPolicy.inputToken,
        limits: sortedNewSwapLimits,
      });
    }
  }

  return addedSwapLimits;
};

export const BOOL_UNDEFINED = 0;
export const BOOL_TRUE = 1;
export const BOOL_FALSE = 2;

async function findPoliciesDiff(
  chainId: ChainId,
  policyRule: PolicyRules,
): Promise<
  (
    | AddDestinations
    | RemoveDestinations
    | AddSpendingLimits
    | SetAccessList
    | SetContractAccess
    | AddSwapLimits
  )[]
> {
  const spendingPolicyDiff = await findSpendingPoliciesDiff(
    policyRule.groupId,
    chainId,
    policyRule.transferControls,
  );
  const allowlistPolicyDiff = await findAllowlistPoliciesDiff(
    policyRule.groupId,
    chainId,
    policyRule.allowlistPolicies,
  );
  const swapPolicyDiff = await findSwapPoliciesDiff(
    policyRule.groupId,
    chainId,
    policyRule.swapPolicies,
  );

  return [...spendingPolicyDiff, ...allowlistPolicyDiff, ...swapPolicyDiff];
}

export function getDelegateGroupDiff(
  groupId: string,
  onChainDelegates: readonly Address[],
  delegateAddresses: readonly Address[],
): (AddDelegatesToGroup | RemoveDelegatesFromGroup)[] {
  const { deletedItems: deletedDelegates, addedItems: addedDelegates } =
    filterAddressListChanges(onChainDelegates, delegateAddresses);

  const policyChanges: (AddDelegatesToGroup | RemoveDelegatesFromGroup)[] = [];

  if (addedDelegates.length > 0) {
    policyChanges.push({
      type: ADD_DELEGATES_TO_GROUP_POLICY_TAG,
      groupId,
      delegates: addedDelegates,
    });
  }

  if (deletedDelegates.length > 0) {
    policyChanges.push({
      type: REMOVE_DELEGATES_FROM_GROUP_POLICY_TAG,
      groupId,
      delegates: deletedDelegates,
    });
  }

  return policyChanges;
}

export const POLICIES_DEPLOYMENT_BLOCK: Record<number, number> = {
  [ChainId.ETH_MAINNET.toString()]: 20973761,
  [ChainId.ETH_SEPOLIA.toString()]: 6864182,
  [ChainId.BASE_MAINNET.toString()]: 20987388,
  [ChainId.ARBITRUM_MAINNET.toString()]: 264466915,
};

export async function generateOnChainPolicyChangeDiff(
  policyRules: PolicyRules[],
  safeAddress: Address,
  chainId: ChainId,
): Promise<PolicyChange[]> {
  const policyChanges: PolicyChange[] = [];
  let onChainPolicyAccess: readonly Address[] = [];
  const spendingLimitPolicyAddress: Address = getContractAddress(
    chainId,
    "spending",
  );
  const allowlistPolicyAddress: Address = getContractAddress(
    chainId,
    "allowlistPolicy",
  );
  const swapLimitPolicyAddress: Address = getContractAddress(
    chainId,
    "swapLimitPolicy",
  );

  const onChainGroupIds = await getSafeGroupIds(safeAddress, chainId);

  // first check if any groups must be removed from the safe
  // if any onchain group isnt in the policyRules, we need to remove it
  for (const onChainGroupId of onChainGroupIds) {
    if (!policyRules.some((rule) => rule.groupId === onChainGroupId)) {
      policyChanges.push({
        type: REMOVE_GROUP_FROM_SAFE_POLICY_TAG,
        groupId: onChainGroupId,
      });
    }
  }

  for (const policyRule of policyRules) {
    // check if groupId exists on the PolicyManager contract (aka do we
    // need to InitializeEditor)
    let groupId: string = policyRule.groupId;
    // two cases:
    // 1) user did not pass groupId (is a new group), create new groupId
    if (groupId === "") {
      groupId = randomBytesHex(32);

      policyChanges.push({
        type: INITIALIZE_EDITOR_POLICY_TAG,
        groupId,
      });

      policyChanges.push({
        type: ADD_GROUP_TO_SAFE_POLICY_TAG,
        groupId,
      });

      // also push fresh delegates array to new groupId
      if (policyRule.delegates.length > 0) {
        policyChanges.push({
          type: ADD_DELEGATES_TO_GROUP_POLICY_TAG,
          groupId,
          delegates: policyRule.delegates,
        });
      }

      policyRule.groupId = groupId;
    } else {
      // 2) user passed groupId (is an existing group), if not found error
      // open question: would the resulting transaction fail if we try sending this without checking the safeAddress is a valid editor?

      onChainPolicyAccess = await getAllGroupPolicyAccess(groupId, chainId);

      const isEditor = await isGroupEditor(groupId, safeAddress, chainId);
      if (!isEditor) {
        throw new Error(
          `Safe Address (${safeAddress}) is not editor for groupId (${groupId})`,
        );
      }

      // check if group id has already been added to safe
      const groupAddedToSafe = onChainGroupIds.some((id) => id === groupId);
      if (!groupAddedToSafe) {
        policyChanges.push({
          type: ADD_GROUP_TO_SAFE_POLICY_TAG,
          groupId,
        });
      }

      // groupId found, get difference in delegates array from input and on-chain
      const onChainDelegates: readonly Address[] = await getAllDelegates(
        groupId,
        chainId,
      );
      const delegateDiff: PolicyChange[] = getDelegateGroupDiff(
        groupId,
        onChainDelegates,
        policyRule.delegates,
      );
      policyChanges.push(...delegateDiff);
    }

    const policyAccess: Address[] = []; // group Id policy access

    // also add policy contract access to new group (if applicable)
    if (policyRule.transferControls.length > 0) {
      policyAccess.push(spendingLimitPolicyAddress);
    }
    if (policyRule.allowlistPolicies.length > 0) {
      policyAccess.push(allowlistPolicyAddress);
    }
    if (policyRule.swapPolicies.length > 0) {
      policyAccess.push(swapLimitPolicyAddress);
    }

    const sortedPolicyAccess = policyAccess.toSorted();

    // compare onChainPolicyAccess and policyAccess, if they do not contain the same addresses, create a tx
    let isOnChainPolicyAccessDifferent = false;
    // special case: if onChainPolicyAccess is empty, but policyAccess is not, we need to add all policyAccess
    if (onChainPolicyAccess.length === 0) {
      if (policyAccess.length > 0) {
        isOnChainPolicyAccessDifferent = true;
      }
    } else {
      // otherwise, compare the two arrays to see if they contain the same addresses
      checkOnChainPolicyAccess: for (const address of onChainPolicyAccess) {
        if (policyAccess.includes(address) === false) {
          isOnChainPolicyAccessDifferent = true;
          break checkOnChainPolicyAccess;
        }
      }
    }
    if (isOnChainPolicyAccessDifferent) {
      policyChanges.push({
        type: ADD_GROUP_POLICY_ACCESS_POLICY_TAG,
        groupId,
        policies: sortedPolicyAccess,
      });
    }

    const policiesDiff: PolicyChange[] = await findPoliciesDiff(
      chainId,
      policyRule,
    );
    policyChanges.push(...policiesDiff);
  }

  return policyChanges;
}
