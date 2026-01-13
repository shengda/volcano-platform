import { getSafeById } from "../../../safe/resolvers/Query/safe";
import type {
  PolicyType,
  QueryResolvers,
} from "./../../../graphql/generated/types.generated";
import { assertOrganizationAccess } from "@fountain/drizzle/src/organization/controllers/orgAccess";
import { getPolicyRule } from "@fountain/drizzle/src/transaction/util/getPolicyRules";

export const policyTypes: NonNullable<QueryResolvers["policyTypes"]> = async (
  _parent,
  { input },
  { authInfo },
) => {
  if (!authInfo?.user) throw new Error("Unauthenticated");

  const safe = await getSafeById(input.safeId);
  assertOrganizationAccess(authInfo.user, safe.organizationId);

  const policyRule = await getPolicyRule(safe.chainId, input.groupId);
  const policyTypes: PolicyType[] = [];

  if (policyRule.transferControls.length > 0) {
    policyTypes.push("SpendingLimit");
  }

  if (policyRule.allowlistPolicies.length > 0) {
    policyTypes.push("Allowlist");
  }

  if (policyRule.swapPolicies.length > 0) {
    policyTypes.push("SwapLimit");
  }

  return policyTypes;
};
