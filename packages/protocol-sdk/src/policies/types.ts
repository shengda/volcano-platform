import { ErrorIfOverlapping } from "@fountain/common/src/TypeAssertions";
import { ChainId } from "../types/ChainId";
import { PolicyContractType, DelegateTxData } from "..";
import {
  POLICY_MANAGER_CHANGE_TAGS,
  PolicyManagerChange,
  PolicyManagerChangeTag,
} from "./policy-manager/types";
import { Address } from "../types/Address";
import {
  SPENDING_LIMIT_POLICY_CHANGE_TAGS,
  SpendingLimitPolicyChange,
  SpendingLimitPolicyChangeTag,
} from "./spending-limit-policy/types";
import {
  ALLOWLIST_POLICY_CHANGE_TAGS,
  AllowlistPolicyChange,
} from "./allowlist-policy";
import {
  SWAP_POLICY_CHANGE_TAGS,
  SwapPolicyChange,
  SwapPolicyChangeTag,
} from "./swap-limit-policy";

export type MaybeDecoded<T> = T | string;
export type DecodeFunction<T> = (data: MaybeDecoded<T>) => MaybeDecoded<T>;

export function bind<T>(
  funcs: DecodeFunction<T>[],
): (p: MaybeDecoded<T>[]) => MaybeDecoded<T>[] {
  return (input: MaybeDecoded<T>[]) => {
    const [head, ...tail] = funcs;
    if (head === undefined) return input;
    const tailFunc = bind<T>(tail);
    return tailFunc(input.map(head));
  };
}

// general policy types

export type PolicyChange =
  | PolicyManagerChange
  | SpendingLimitPolicyChange
  | AllowlistPolicyChange
  | SwapPolicyChange;

export function isPolicyManagerChange(
  p: PolicyChange,
): p is PolicyManagerChange {
  return POLICY_MANAGER_CHANGE_TAGS.includes(p.type);
}

export const POLICY_CHANGE_TAG = "UpdatePolicyTransaction";
export type PolicyChangeTransaction = {
  changes: PolicyChange[];
  type: typeof POLICY_CHANGE_TAG;
};

export const DELEGATE_TRANSFER_TAG = "DelegateTransfer";
export type DelegateTransferTransaction = {
  token: string;
  delegate: string;
  to: string;
  value: bigint;
  type: typeof DELEGATE_TRANSFER_TAG;
};

export const DELEGATE_SMART_CONTRACT_TRANSACTION_TAG =
  "DelegateSmartContractTransaction";
export type DelegateSmartContractTransaction = {
  delegate: string;
  to: string;
  value: bigint;
  data: string;
  type: typeof DELEGATE_SMART_CONTRACT_TRANSACTION_TAG;
};

export function isSpendingLimitPolicyChange(
  p: PolicyChange,
): p is SpendingLimitPolicyChange {
  return SPENDING_LIMIT_POLICY_CHANGE_TAGS.includes(p.type);
}

export function isAllowlistPolicyChange(
  p: PolicyChange,
): p is AllowlistPolicyChange {
  return ALLOWLIST_POLICY_CHANGE_TAGS.includes(p.type);
}

export function isSwapPolicyChange(p: PolicyChange): p is SwapPolicyChange {
  return SWAP_POLICY_CHANGE_TAGS.includes(p.type);
}

type _assertion_ = ErrorIfOverlapping<
  SpendingLimitPolicyChangeTag &
    PolicyManagerChangeTag &
    AllowlistPolicyChange &
    SwapPolicyChangeTag
>;

export type PolicyAndProof = {
  policy: Address;
  proof: string;
};

export type PolicyAndProofResult =
  | {
      isMulti: true;
      result: PolicyAndProof[][];
    }
  | {
      isMulti: false;
      result: PolicyAndProof[];
    };

export interface GetPolicyProofPreparedArgs {
  key: Address;
  data?: string;
  groupId: string;
}
export interface GetPolicyProofArgs {
  delegateTx: DelegateTxData;
  chainId: ChainId;
}
export interface GetPolicyProofArgsKeyOptional extends GetPolicyProofArgs {
  key?: Address;
}
export interface GetPolicyProofArgsKeyRequired extends GetPolicyProofArgs {
  key: Address;
}

export interface PolicyProofConfig {
  policy: PolicyContractType;
  keyFetcher: (
    delegateTx: DelegateTxData,
    keyOverride?: Address,
  ) => Address | undefined;
  getPolicyProofs: (props: GetPolicyProofArgsKeyRequired) => Promise<string>;
}
