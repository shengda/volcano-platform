// PolicyManager (and GroupManager and EditorManager)

import { TransferControlPolicy } from "../spending-limit-policy/types";
import {
  DecodeFunction,
  MaybeDecoded,
  bind,
  policyManagerInterface,
} from "../..";
import { AssertTrue, Equals } from "@fountain/common/src/TypeAssertions";
import { Address } from "../../types/Address";
import { AllowlistPolicy } from "../allowlist-policy";
import { SwapPolicy } from "../swap-limit-policy";

export type PolicyRules = {
  groupId: string;
  delegates: readonly Address[];
  transferControls: readonly TransferControlPolicy[];
  allowlistPolicies: AllowlistPolicy[];
  swapPolicies: readonly SwapPolicy[];
};

export const INITIALIZE_EDITOR_POLICY_TAG = "initialize_editor";
export const ADD_GROUP_POLICY_ACCESS_POLICY_TAG = "add_group_policy_access";
export const ADD_GROUP_TO_SAFE_POLICY_TAG = "add_group_to_safe";
export const REMOVE_GROUP_FROM_SAFE_POLICY_TAG = "remove_group_from_safe";
export const ADD_DELEGATES_TO_GROUP_POLICY_TAG = "add_delegates_to_group";
export const REMOVE_DELEGATES_FROM_GROUP_POLICY_TAG =
  "remove_delegates_from_group";

type PolicyManagerChanges = Readonly<{
  [INITIALIZE_EDITOR_POLICY_TAG]: Readonly<{
    type: typeof INITIALIZE_EDITOR_POLICY_TAG;
    groupId: string;
  }>;
  [ADD_GROUP_POLICY_ACCESS_POLICY_TAG]: Readonly<{
    type: typeof ADD_GROUP_POLICY_ACCESS_POLICY_TAG;
    groupId: string;
    policies: readonly Address[];
  }>;
  [ADD_GROUP_TO_SAFE_POLICY_TAG]: Readonly<{
    type: typeof ADD_GROUP_TO_SAFE_POLICY_TAG;
    groupId: string;
  }>;
  [REMOVE_GROUP_FROM_SAFE_POLICY_TAG]: Readonly<{
    type: typeof REMOVE_GROUP_FROM_SAFE_POLICY_TAG;
    groupId: string;
  }>;
  [ADD_DELEGATES_TO_GROUP_POLICY_TAG]: Readonly<{
    type: typeof ADD_DELEGATES_TO_GROUP_POLICY_TAG;
    groupId: string;
    delegates: readonly Address[];
  }>;
  [REMOVE_DELEGATES_FROM_GROUP_POLICY_TAG]: Readonly<{
    type: typeof REMOVE_DELEGATES_FROM_GROUP_POLICY_TAG;
    groupId: string;
    delegates: readonly Address[];
  }>;
}>;

// initializeEditor(bytes32 groupId)
export type InitializeEditor =
  PolicyManagerChanges[typeof INITIALIZE_EDITOR_POLICY_TAG];

// addGroupPolicyAccess(bytes32 groupId, IPolicy[] calldata policies)
export type AddGroupPolicyAccess =
  PolicyManagerChanges[typeof ADD_GROUP_POLICY_ACCESS_POLICY_TAG];

// addGroupToSafe(bytes32 groupId)
export type AddGroupToSafe =
  PolicyManagerChanges[typeof ADD_GROUP_TO_SAFE_POLICY_TAG];

// removeGroupFromSafe(bytes32 groupId)
export type RemoveGroupFromSafe =
  PolicyManagerChanges[typeof REMOVE_GROUP_FROM_SAFE_POLICY_TAG];

// addDelegatesToGroup(bytes32 groupId, address[] calldata delegates)
export type AddDelegatesToGroup =
  PolicyManagerChanges[typeof ADD_DELEGATES_TO_GROUP_POLICY_TAG];

// removeDelegatesFromGroup(bytes32 groupId, address[] calldata delegates)
export type RemoveDelegatesFromGroup =
  PolicyManagerChanges[typeof REMOVE_DELEGATES_FROM_GROUP_POLICY_TAG];

const isOfSelector = (
  data: string,
  functionName: Parameters<typeof policyManagerInterface.getFunction>[0],
): boolean => {
  return (
    data.slice(0, 10) ===
    policyManagerInterface.getFunction(functionName)?.selector
  );
};

export type PolicyManagerChange =
  PolicyManagerChanges[keyof PolicyManagerChanges];

type Encoder<T> = Readonly<{
  encode(t: T): string;
  decode: DecodeFunction<PolicyManagerChange>;
}>;

const ENCODERS: Readonly<{
  [K in keyof PolicyManagerChanges]: Encoder<PolicyManagerChanges[K]>;
}> = {
  [INITIALIZE_EDITOR_POLICY_TAG]: {
    encode: ({ groupId }: InitializeEditor): string => {
      return policyManagerInterface.encodeFunctionData("initializeEditor", [
        groupId,
      ]);
    },
    decode: (data): MaybeDecoded<PolicyManagerChange> => {
      if (typeof data !== "string" || !isOfSelector(data, "initializeEditor")) {
        return data;
      }
      const [groupId] = policyManagerInterface.decodeFunctionData(
        "initializeEditor",
        data,
      );

      return {
        type: INITIALIZE_EDITOR_POLICY_TAG,
        groupId,
      };
    },
  },
  [ADD_GROUP_POLICY_ACCESS_POLICY_TAG]: {
    encode: ({ groupId, policies }: AddGroupPolicyAccess): string => {
      return policyManagerInterface.encodeFunctionData("addGroupPolicyAccess", [
        groupId,
        [...policies],
      ]);
    },
    decode: (data): MaybeDecoded<PolicyManagerChange> => {
      if (
        typeof data !== "string" ||
        !isOfSelector(data, "addGroupPolicyAccess")
      ) {
        return data;
      }
      const [groupId, policies] = policyManagerInterface.decodeFunctionData(
        "addGroupPolicyAccess",
        data,
      );

      return {
        type: ADD_GROUP_POLICY_ACCESS_POLICY_TAG,
        groupId,
        policies,
      };
    },
  },
  [ADD_GROUP_TO_SAFE_POLICY_TAG]: {
    encode: ({ groupId }: AddGroupToSafe): string => {
      return policyManagerInterface.encodeFunctionData("addGroupToSafe", [
        groupId,
      ]);
    },
    decode: (data): MaybeDecoded<PolicyManagerChange> => {
      if (typeof data !== "string" || !isOfSelector(data, "addGroupToSafe")) {
        return data;
      }
      const [groupId] = policyManagerInterface.decodeFunctionData(
        "addGroupToSafe",
        data,
      );

      return {
        type: ADD_GROUP_TO_SAFE_POLICY_TAG,
        groupId,
      };
    },
  },
  [REMOVE_GROUP_FROM_SAFE_POLICY_TAG]: {
    encode: ({ groupId }: RemoveGroupFromSafe): string => {
      return policyManagerInterface.encodeFunctionData("removeGroupFromSafe", [
        groupId,
      ]);
    },
    decode: (data): MaybeDecoded<PolicyManagerChange> => {
      if (
        typeof data !== "string" ||
        !isOfSelector(data, "removeGroupFromSafe")
      ) {
        return data;
      }
      const [groupId] = policyManagerInterface.decodeFunctionData(
        "removeGroupFromSafe",
        data,
      );

      return {
        type: REMOVE_GROUP_FROM_SAFE_POLICY_TAG,
        groupId,
      };
    },
  },
  [ADD_DELEGATES_TO_GROUP_POLICY_TAG]: {
    encode: ({ groupId, delegates }: AddDelegatesToGroup): string => {
      return policyManagerInterface.encodeFunctionData("addDelegatesToGroup", [
        groupId,
        [...delegates],
      ]);
    },
    decode: (data): MaybeDecoded<PolicyManagerChange> => {
      if (
        typeof data !== "string" ||
        !isOfSelector(data, "addDelegatesToGroup")
      ) {
        return data;
      }
      const [groupId, delegates] = policyManagerInterface.decodeFunctionData(
        "addDelegatesToGroup",
        data,
      );

      return {
        type: ADD_DELEGATES_TO_GROUP_POLICY_TAG,
        groupId,
        delegates,
      };
    },
  },
  [REMOVE_DELEGATES_FROM_GROUP_POLICY_TAG]: {
    encode: ({ groupId, delegates }: RemoveDelegatesFromGroup): string => {
      return policyManagerInterface.encodeFunctionData(
        "removeDelegatesFromGroup",
        [groupId, [...delegates]],
      );
    },
    decode: (data): MaybeDecoded<PolicyManagerChange> => {
      if (
        typeof data !== "string" ||
        !isOfSelector(data, "removeDelegatesFromGroup")
      ) {
        return data;
      }
      const [groupId, delegates] = policyManagerInterface.decodeFunctionData(
        "removeDelegatesFromGroup",
        data,
      );

      return {
        type: REMOVE_DELEGATES_FROM_GROUP_POLICY_TAG,
        groupId,
        delegates,
      };
    },
  },
};

export function encodePolicyManagerChange(change: PolicyManagerChange): string {
  switch (change.type) {
    case INITIALIZE_EDITOR_POLICY_TAG:
      return ENCODERS[change.type].encode(change);
    case ADD_GROUP_POLICY_ACCESS_POLICY_TAG:
      return ENCODERS[change.type].encode(change);
    case ADD_GROUP_TO_SAFE_POLICY_TAG:
      return ENCODERS[change.type].encode(change);
    case REMOVE_GROUP_FROM_SAFE_POLICY_TAG:
      return ENCODERS[change.type].encode(change);
    case ADD_DELEGATES_TO_GROUP_POLICY_TAG:
      return ENCODERS[change.type].encode(change);
    case REMOVE_DELEGATES_FROM_GROUP_POLICY_TAG:
      return ENCODERS[change.type].encode(change);
  }
}

export function decodePolicyManagerChanges(calls: string[]) {
  const allDecoders: DecodeFunction<PolicyManagerChange>[] = Object.values(
    ENCODERS,
  ).map((x) => x.decode);

  return bind<PolicyManagerChange>(allDecoders)(calls).flatMap((x) => {
    // If `x` is a string, we couldn't deserialize it.
    if (typeof x === "string") return [];
    return [x];
  });
}

export type PolicyManagerChangeTag = keyof PolicyManagerChanges;
export const POLICY_MANAGER_CHANGE_TAGS = Object.keys(ENCODERS);

type _assert_tags_equal_ = AssertTrue<
  Equals<PolicyManagerChangeTag, keyof PolicyManagerChanges>
>;
