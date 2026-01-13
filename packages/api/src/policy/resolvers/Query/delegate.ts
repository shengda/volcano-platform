import { getSafeById } from "../../../safe/resolvers/Query/safe";
import type { QueryResolvers } from "./../../../graphql/generated/types.generated";
import { assertOrganizationAccess } from "@fountain/drizzle/src/organization/controllers/orgAccess";
import { getPolicyRulesBulkWithSafeBackup } from "@fountain/drizzle/src/transaction/util/getPolicyRulesBulk";
import { getSpentByDelegate } from "@fountain/protocol-sdk";
import { Address } from "@fountain/protocol-sdk/src/types/Address";

export const delegate: NonNullable<QueryResolvers["delegate"]> = async (
  _parent,
  { input },
  { authInfo },
) => {
  if (!authInfo?.user) throw new Error("Unauthenticated");

  const dbSafe = await getSafeById(input.safeId);
  assertOrganizationAccess(authInfo.user, dbSafe.organizationId);

  const safeAddress = Address.ofString(dbSafe.address);
  if (safeAddress === undefined) throw new Error("Invalid address");

  const delegateAddress = Address.ofString(input.delegateAddress);
  if (delegateAddress === undefined) throw new Error("Invalid address");

  if (input.tokenAddress) {
    const tokenAddress = Address.ofString(input.tokenAddress);
    if (tokenAddress === undefined) throw new Error("Invalid address");

    const spent = await getSpentByDelegate(
      dbSafe.chainId,
      delegateAddress,
      tokenAddress,
      safeAddress,
    );

    return [spent];
  }

  const policies = await getPolicyRulesBulkWithSafeBackup({
    chainId: dbSafe.chainId,
    safeAddress,
  });
  const delegatePolicies = policies.filter((policy) =>
    policy.delegates.includes(delegateAddress),
  );
  const delegateTokens: Address[] = [];
  for (const policy of delegatePolicies) {
    for (const transferControl of policy.transferControls) {
      const tokenAddress = Address.ofString(transferControl.tokenAddress);
      if (
        tokenAddress === undefined ||
        delegateTokens.includes(transferControl.tokenAddress)
      )
        continue;
      delegateTokens.push(transferControl.tokenAddress);
    }
  }
  const spent = await Promise.all(
    delegateTokens.map((tokenAddress) =>
      getSpentByDelegate(
        dbSafe.chainId,
        delegateAddress,
        tokenAddress,
        safeAddress,
      ),
    ),
  );

  return spent;
};
