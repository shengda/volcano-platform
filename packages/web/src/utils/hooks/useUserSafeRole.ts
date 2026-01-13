import { CompactSafeFieldsFragment } from "../../gql/generated/graphql";
import { RecommendedPolicyDelegateRules } from "../../gql/generated/msw";
import { SafeWithDelegates } from "../../safes/hooks/useSafeWithDelegates";
import { useSafeWithDelegates } from "../../safes/hooks/useSafeWithDelegates";
import { UserSafeRoleType } from "@fountain/protocol-sdk";
import { useMemo } from "react";
import { useAccount } from "wagmi";

interface UserSafeRoleReturn {
  data: UserSafeRoleType[] | undefined;
  loading: boolean;
}

const getUserSafeRoles = (safe: SafeWithDelegates, address: `0x${string}`) => {
  const userRoles: UserSafeRoleType[] = [];
  if (safe.ownerAddresses.includes(address)) {
    userRoles.push("owner");
  }
  if (safe.delegateAddresses.includes(address)) {
    userRoles.push("delegate");
  }
  return userRoles;
};

export const useUserSafeRoles = (
  safeId: string | undefined,
): UserSafeRoleReturn => {
  const { isConnected, address } = useAccount();
  const { safe, loading } = useSafeWithDelegates({
    safeId,
  });

  const userSafeRoles = useMemo(() => {
    if (!safe || !isConnected || !address) return undefined;
    const roles = getUserSafeRoles(safe, address);
    if (
      !roles.length ||
      (roles.length === 1 && roles[0] === "neither-owner-nor-delegate")
    ) {
      return undefined;
    }
    return roles;
  }, [safe, isConnected, address]);

  return { data: userSafeRoles, loading: loading };
};

export const useBestUserSafeRole = (
  safe: CompactSafeFieldsFragment | undefined,
  recommendedPolicy:
    | Omit<RecommendedPolicyDelegateRules, "policyRules">
    | undefined,
): { data: UserSafeRoleType } => {
  // selects best role for user based on owner status, delegate status through recommendedPolicy, and approval thresholds
  const { isConnected, address } = useAccount();
  const bestUserSafeRole = useMemo((): UserSafeRoleType => {
    if (!safe || !isConnected || !address) return "neither-owner-nor-delegate";

    // if both owner and delegate, choose the one with the lower approval threshold
    const isSafeOwner = safe.ownerAddresses.includes(address);
    if (isSafeOwner && recommendedPolicy) {
      return recommendedPolicy.approvalThreshold < safe.approvalThreshold
        ? "delegate"
        : "owner";
    } else if (isSafeOwner) {
      return "owner";
    } else if (recommendedPolicy) {
      return "delegate";
    }
    return "neither-owner-nor-delegate";
  }, [isConnected, address, safe, recommendedPolicy]);

  return { data: bestUserSafeRole };
};
