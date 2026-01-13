import { SafeMapper } from "../schema.mappers";
import type {
  PolicyRules,
  SafeResolvers,
} from "./../../graphql/generated/types.generated";
import { loadBalances } from "@fountain/drizzle/src/asset/loaders/balanceLoader";
import { getSafeDelegates } from "@fountain/drizzle/src/safe/util/getSafeDelegates";
import { getPolicyRulesBulkWithSafeBackup } from "@fountain/drizzle/src/transaction/util/getPolicyRulesBulk";
import { suggestNextOwnerNonce } from "@fountain/drizzle/src/transaction/util/suggestNextOwnerNonce";
import { NO_SAFE_AT_ADDRESS, SafeCache } from "@fountain/protocol-sdk";
import { LOG } from "@fountain/protocol-sdk/src/logs/logger";
import { TypedSafe } from "@fountain/protocol-sdk/src/safe/typed_safe";
import { Address } from "@fountain/protocol-sdk/src/types/Address";

export const Safe: SafeResolvers = {
  balances: (safe: SafeMapper) => {
    return loadBalances(safe.chainId, safe.safeAddress);
  },
  policy: async (safe: SafeMapper) => {
    const policyRules = await getPolicyRulesBulkWithSafeBackup({
      chainId: safe.chainId,
      safeAddress: safe.safeAddress,
    });
    return policyRules.map(
      (rule): PolicyRules => ({
        delegates: [...rule.delegates],
        groupId: rule.groupId,
        transferControls: rule.transferControls.map((control) => ({
          tokenAddress: control.tokenAddress,
          destinations: control.destinations,
          spendingLimits: control.spendingLimits.map((limit) => ({
            valueLimit: limit.valueLimit,
            approvals: limit.approvals,
            timePeriod: limit.timePeriod,
          })),
        })),
        allowlistPolicies: rule.allowlistPolicies.map((policy) => ({
          target: policy.target,
          policyHash: policy.policyHash,
          functionAccesses: policy.functionAccesses.map((access) => ({
            sig: access.sig,
            valueLimit: access.valueLimit,
          })),
        })),
        swapPolicies: rule.swapPolicies.map((policy) => ({
          inputToken: policy.inputToken,
          swapLimits: policy.swapLimits.map((limit) => ({
            outputToken: limit.outputToken,
            inputTokenAmount: limit.inputTokenAmount,
            timePeriod: limit.timePeriod,
          })),
        })),
      }),
    );
  },
  approvalThreshold: async (safe: SafeMapper) => {
    const safeInstance = await SafeCache.INSTANCE.getOrFetchSafe(
      safe.chainId,
      safe.safeAddress,
    );
    if (safeInstance === NO_SAFE_AT_ADDRESS) {
      throw new Error("No safe at address");
    }
    return safeInstance.getThreshold();
  },
  currentNonce: async (safe: SafeMapper) => {
    const safeInstance = await SafeCache.INSTANCE.getOrFetchSafe(
      safe.chainId,
      safe.safeAddress,
    );
    if (safeInstance === NO_SAFE_AT_ADDRESS) {
      throw new Error("No safe at address");
    }
    return safeInstance.getNonce();
  },
  recommendedNonce: async (safe: SafeMapper) => {
    const safeSdk = await SafeCache.INSTANCE.getOrFetchSafe(
      safe.chainId,
      safe.safeAddress,
    );
    if (safeSdk === NO_SAFE_AT_ADDRESS) {
      throw new Error("Safe not found!");
    }

    const typedSafe = new TypedSafe(safe.safeAddress, safe.chainId, safeSdk);

    return suggestNextOwnerNonce({
      safe: typedSafe,
      safeId: safe.safeId,
      requestedNonce: undefined,
    });
  },
  ownerAddresses: async (safe: SafeMapper) => {
    const address = Address.ofString(safe.safeAddress);
    if (address === undefined) throw new Error("Invalid address!");

    const safeInstance = await SafeCache.INSTANCE.getOrFetchSafe(
      safe.chainId,
      address,
    );
    if (safeInstance === NO_SAFE_AT_ADDRESS) {
      throw new Error("No safe at address");
    }
    return safeInstance.getOwners();
  },
  delegateAddresses: async (safe: SafeMapper) => {
    try {
      const delegates = await getSafeDelegates(safe.chainId, safe.safeAddress);
      return [...delegates];
    } catch (e) {
      LOG.error("Error getting delegates");
      return [];
    }
  },
};
