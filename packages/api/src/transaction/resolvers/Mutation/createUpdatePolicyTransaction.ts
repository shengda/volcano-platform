import { getSafeById } from "../../../safe/resolvers/Query/safe";
import { TransactionContext } from "../../mapping/mapTransaction";
import {
  UpdatePolicyTransactionMapper,
  mapUpdatePolicyTransaction,
} from "../../mapping/mapUpdatePolicyTransaction";
import type {
  MutationResolvers,
  PolicyRulesInput,
} from "./../../../graphql/generated/types.generated";
import { drizzle } from "@fountain/drizzle/src/database";
import { policyUpdateTransactions } from "@fountain/drizzle/src/database/schema";
import { assertOrganizationAccess } from "@fountain/drizzle/src/organization/controllers/orgAccess";
import { getPolicyUpdateTransctions } from "@fountain/drizzle/src/transaction/database/getTransactions";
import { suggestNextOwnerNonce } from "@fountain/drizzle/src/transaction/util/suggestNextOwnerNonce";
import {
  NO_SAFE_AT_ADDRESS,
  PolicyChange,
  SafeCache,
  createUpdatePolicyTx,
  generateOnChainPolicyChangeDiff,
} from "@fountain/protocol-sdk";
import { PolicyRules as PolicyRulesSchema } from "@fountain/protocol-sdk/src/policies/policy-manager/types";
import { TypedSafe } from "@fountain/protocol-sdk/src/safe/typed_safe";
import { Address } from "@fountain/protocol-sdk/src/types/Address";

export const mapPolicyRulesInput = (
  policyRules: PolicyRulesInput[],
): PolicyRulesSchema[] => {
  return policyRules.map((policyRule: PolicyRulesInput) => ({
    groupId: policyRule.groupId,
    delegates: policyRule.delegates,
    transferControls: policyRule.transferControls,
    allowlistPolicies: policyRule.allowlistPolicies,
    swapPolicies: policyRule.swapPolicies,
  }));
};

export const createUpdatePolicyTransaction: NonNullable<
  MutationResolvers["createUpdatePolicyTransaction"]
> = async (
  _parent,
  { input },
  { authInfo },
): Promise<UpdatePolicyTransactionMapper> => {
  if (!authInfo?.user) throw new Error("Unauthenticated");
  const policyRulesInput: PolicyRulesInput[] = input.policyRules;

  const safeId = input.safeId;

  const dbSafe = await getSafeById(safeId);
  assertOrganizationAccess(authInfo.user, dbSafe.organizationId);
  // TODO: also check user permissions.

  const safeAddress = Address.ofString(dbSafe.address);
  if (safeAddress === undefined) throw new Error("Invalid address");

  const chainId = dbSafe.chainId;

  const safeSdk = await SafeCache.INSTANCE.getOrFetchSafe(chainId, safeAddress);
  if (safeSdk === NO_SAFE_AT_ADDRESS) {
    throw new Error(
      `Bad Request: No deployed safe found. ${JSON.stringify({
        safeAddress,
        chainId,
      })}`,
    );
  }
  const safe = new TypedSafe(safeAddress, chainId, safeSdk);

  const nonce = await suggestNextOwnerNonce({
    safe: safe,
    safeId: dbSafe.id,
    requestedNonce: input.nonce ?? undefined,
  });

  const txDiff: PolicyChange[] = await generateOnChainPolicyChangeDiff(
    policyRulesInput,
    Address.ofStringOrThrow(dbSafe.address),
    chainId,
  );

  const policyTx = await createUpdatePolicyTx({
    chainId,
    safeAddress,
    txDiff,
    nonce,
  });

  const existingTx = await getPolicyUpdateTransctions({
    organizationId: dbSafe.organizationId,
    safeTxHash: policyTx.safeTxHash,
  });
  if (existingTx[0] !== undefined) {
    const context = TransactionContext.make({
      tx: { id: existingTx[0].id },
      safe: {
        address: safeAddress,
        chainId: chainId,
      },
      authUser: authInfo,
    });

    return mapUpdatePolicyTransaction({ tx: existingTx[0], context: context });
  }

  const [policyUpdateTransaction] = await drizzle()
    .insert(policyUpdateTransactions)
    .values({
      createdBy: authInfo.user.id,
      safeId: dbSafe.id,
      safeTxHash: policyTx.safeTxHash,
      to: Address.ofStringOrThrow(policyTx.safeTx.data.to),
      value: policyTx.safeTx.data.value,
      data: policyTx.safeTx.data.data,
      operation: policyTx.safeTx.data.operation,
      nonce: nonce,
    })
    .onConflictDoNothing()
    .returning();

  if (policyUpdateTransaction === undefined) {
    throw new Error(
      "Internal Server Error: Could not insert an UpdatePolicyTransaction",
    );
  }

  const context = TransactionContext.make({
    tx: policyUpdateTransaction,
    safe: {
      address: safeAddress,
      chainId: chainId,
    },
    authUser: authInfo,
  });

  return mapUpdatePolicyTransaction({
    tx: policyUpdateTransaction,
    context: context,
  });
};
