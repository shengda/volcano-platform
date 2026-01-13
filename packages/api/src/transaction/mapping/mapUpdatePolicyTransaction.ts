import { PolicyChange } from "../../graphql/generated/types.generated";
import { OwnerTransactionMapper, TransactionContext } from "./mapTransaction";
import { unreachable } from "@fountain/common/src/Assert";
import { policyUpdateTransactions } from "@fountain/drizzle/src/database/schema";
import {
  decodePolicyTransactionFromDB,
  POLICY_CHANGE_TAG,
  SET_ACCESS_LIST_POLICY_TAG,
  SET_CONTRACT_ACCESS_POLICY_TAG,
} from "@fountain/protocol-sdk";
import { PolicyChange as PolicyChangeSchema } from "@fountain/protocol-sdk";
import {
  ADD_DELEGATES_TO_GROUP_POLICY_TAG,
  ADD_GROUP_POLICY_ACCESS_POLICY_TAG,
  ADD_GROUP_TO_SAFE_POLICY_TAG,
  INITIALIZE_EDITOR_POLICY_TAG,
  REMOVE_DELEGATES_FROM_GROUP_POLICY_TAG,
  REMOVE_GROUP_FROM_SAFE_POLICY_TAG,
} from "@fountain/protocol-sdk/src/policies/policy-manager/types";
import {
  ADD_DESTINATIONS_POLICY_TAG,
  ADD_SPENDING_LIMITS_POLICY_TAG,
  REMOVE_DESTINATIONS_POLICY_TAG,
} from "@fountain/protocol-sdk/src/policies/spending-limit-policy/types";
import { ADD_SWAP_LIMITS_POLICY_TAG } from "@fountain/protocol-sdk/src/policies/swap-limit-policy";

export type UpdatePolicyTransactionMapper = OwnerTransactionMapper & {
  __typename: "UpdatePolicyTransaction";
  policyChanges: PolicyChange[];
};

/**
 * Maps the Protocol SDK type PolicyChange[] to the GraphQL PolicyChange[] type
 * @param policyChanges - The Protocol SDK type PolicyChange[] (named as PolicyChangeSchema[])
 * @returns The GraphQL PolicyChange[] type
 */
const mapPolicyRulesFromSchema = (
  policyChanges: PolicyChangeSchema[],
): PolicyChange[] => {
  return policyChanges.map((policyChange: PolicyChangeSchema) => {
    switch (policyChange.type) {
      // PolicyManager
      case INITIALIZE_EDITOR_POLICY_TAG:
        return {
          __typename: "InitializeEditor",
          groupId: policyChange.groupId,
        };
      case ADD_GROUP_POLICY_ACCESS_POLICY_TAG:
        return {
          __typename: "AddGroupPolicyAccess",
          groupId: policyChange.groupId,
          policies: policyChange.policies,
        };
      case ADD_GROUP_TO_SAFE_POLICY_TAG:
        return {
          __typename: "AddGroupToSafe",
          groupId: policyChange.groupId,
        };
      case REMOVE_GROUP_FROM_SAFE_POLICY_TAG:
        return {
          __typename: "RemoveGroupFromSafe",
          groupId: policyChange.groupId,
        };
      case ADD_DELEGATES_TO_GROUP_POLICY_TAG:
        return {
          __typename: "AddDelegatesToGroup",
          groupId: policyChange.groupId,
          delegates: policyChange.delegates,
        };
      case REMOVE_DELEGATES_FROM_GROUP_POLICY_TAG:
        return {
          __typename: "RemoveDelegatesFromGroup",
          groupId: policyChange.groupId,
          delegates: policyChange.delegates,
        };
      // SpendingLimitPolicy
      case ADD_DESTINATIONS_POLICY_TAG:
        return {
          __typename: "AddDestinations",
          groupId: policyChange.groupId,
          token: policyChange.token,
          destinations: policyChange.destinations,
        };
      case REMOVE_DESTINATIONS_POLICY_TAG:
        return {
          __typename: "RemoveDestinations",
          groupId: policyChange.groupId,
          token: policyChange.token,
          destinations: policyChange.destinations,
        };
      case ADD_SPENDING_LIMITS_POLICY_TAG:
        return {
          __typename: "AddSpendingLimits",
          groupId: policyChange.groupId,
          token: policyChange.token,
          limits: policyChange.limits,
        };
      case SET_CONTRACT_ACCESS_POLICY_TAG:
        return {
          __typename: "SetContractAccess",
          groupId: policyChange.groupId,
          target: policyChange.target,
          allowed: policyChange.allowed,
        };
      case SET_ACCESS_LIST_POLICY_TAG:
        return {
          __typename: "SetAccessList",
          groupId: policyChange.groupId,
          target: policyChange.target,
          functionAccesses: policyChange.functionAccesses,
        };
      case ADD_SWAP_LIMITS_POLICY_TAG:
        return {
          __typename: "AddSwapLimits",
          groupId: policyChange.groupId,
          inputToken: policyChange.inputToken,
          limits: policyChange.limits,
        };
      default:
        return unreachable(policyChange);
    }
  });
};

// TODO: Normalize policy transactions in db so we don't have to decode them here
export const mapUpdatePolicyTransaction = ({
  tx,
  context,
}: {
  tx: typeof policyUpdateTransactions.$inferSelect;
  context: TransactionContext;
}): UpdatePolicyTransactionMapper => {
  const decodedData = decodePolicyTransactionFromDB(
    tx.data,
    context.safe.chainId,
  );

  if (decodedData.type !== POLICY_CHANGE_TAG) {
    throw new Error("Mismatching tx data");
  }

  const decodedPolicyChanges: PolicyChangeSchema[] = decodedData.changes;
  const mappedPolicyChanges: PolicyChange[] =
    mapPolicyRulesFromSchema(decodedPolicyChanges);

  return {
    __typename: "UpdatePolicyTransaction",
    // base transaction fields
    transactionId: tx.id,
    safeId: tx.safeId,
    safeAddress: context.safe.address,
    chainId: context.safe.chainId,
    txData: {
      to: tx.to,
      value: tx.value,
      data: tx.data,
      operation: tx.operation,
    },
    createdById: tx.createdBy,
    createdAt: tx.createdAt,
    context: context,
    // owner transaction specific fields
    nonce: tx.nonce,
    safeTxHash: tx.safeTxHash,
    // policy update specific fields
    policyChanges: mappedPolicyChanges,
  } as const;
};
