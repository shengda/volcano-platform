import { DecodeFunction, MaybeDecoded, bind } from "../types";
import { AbiCoder } from "ethers";
import { Address } from "../../types/Address";
import z from "zod";
import { comparing } from "@fountain/common/src/Comparator";
import { allowlistPolicyInterface } from "../../constants";
import { Operation } from "../../safe";

const defaultAbiCoder = AbiCoder.defaultAbiCoder();

export const DEACTIVATED_VALUE = defaultAbiCoder.encode(["uint256"], [1]);
export const ALLOW_ALL_VALUE = defaultAbiCoder.encode(["uint256"], [2]);

export const FunctionAccessTupleType =
  "tuple(bytes4 sig, uint256 valueLimit, uint8 operation, uint8 approvals)";

export const LegacyFunctionAccessTupleType =
  "tuple(bytes4 sig, uint256 valueLimit, uint8 approvals)";

export const FunctionAccessSchema = z.object({
  sig: z.string(),
  valueLimit: z.bigint(),
  operation: z.union([
    z.literal(Operation.Call),
    z.literal(Operation.DelegateCall),
  ]),
  approvals: z.bigint().default(0n),
});
export const FunctionAccessComparator = comparing((x: FunctionAccess) => x.sig);

export type FunctionAccess = z.infer<typeof FunctionAccessSchema>;

export const AllowlistPolicySchema = z.object({
  target: Address.schema,
  policyHash: z.string(),
  functionAccesses: z.array(FunctionAccessSchema),
});

export type AllowlistPolicy = z.infer<typeof AllowlistPolicySchema>;

export const SET_ACCESS_LIST_POLICY_TAG = "call_policy_set_access_list";
export const SET_CONTRACT_ACCESS_POLICY_TAG = "call_policy_set_contract_access";

type AllowlistPolicyChanges = Readonly<{
  [SET_ACCESS_LIST_POLICY_TAG]: Readonly<{
    type: typeof SET_ACCESS_LIST_POLICY_TAG;
    groupId: string;
    target: Address;
    functionAccesses: ReadonlyArray<FunctionAccess>;
  }>;
  [SET_CONTRACT_ACCESS_POLICY_TAG]: Readonly<{
    type: typeof SET_CONTRACT_ACCESS_POLICY_TAG;
    groupId: string;
    target: Address;
    allowed: boolean;
  }>;
}>;

// setAccessList(bytes32 groupId, address target, FunctionAccess[] calldata functionAccesses)
export type SetAccessList =
  AllowlistPolicyChanges[typeof SET_ACCESS_LIST_POLICY_TAG];
// setContractAccess(bytes32 groupId, address target, bool allowed)
export type SetContractAccess =
  AllowlistPolicyChanges[typeof SET_CONTRACT_ACCESS_POLICY_TAG];

const isOfSelector = (
  data: string,
  functionName: Parameters<typeof allowlistPolicyInterface.getFunction>[0],
): boolean => {
  return (
    data.slice(0, 10) ===
    allowlistPolicyInterface.getFunction(functionName)?.selector
  );
};

export type AllowlistPolicyChange =
  AllowlistPolicyChanges[keyof AllowlistPolicyChanges];

type Encoder<T> = Readonly<{
  encode(t: T): string;
  decode: DecodeFunction<AllowlistPolicyChange>;
}>;

const ENCODERS: Readonly<{
  [K in keyof AllowlistPolicyChanges]: Encoder<AllowlistPolicyChanges[K]>;
}> = {
  [SET_ACCESS_LIST_POLICY_TAG]: {
    encode: ({ groupId, target, functionAccesses }: SetAccessList): string => {
      return allowlistPolicyInterface.encodeFunctionData("setAccessList", [
        groupId,
        target,
        [...functionAccesses],
      ]);
    },
    decode: (data): MaybeDecoded<AllowlistPolicyChange> => {
      if (typeof data !== "string" || !isOfSelector(data, "setAccessList")) {
        return data;
      }

      const [groupId, target, functionAccesses] =
        allowlistPolicyInterface.decodeFunctionData("setAccessList", data);

      return {
        type: SET_ACCESS_LIST_POLICY_TAG,
        groupId,
        target,
        functionAccesses,
      };
    },
  },
  [SET_CONTRACT_ACCESS_POLICY_TAG]: {
    encode: ({ groupId, target, allowed }: SetContractAccess): string => {
      return allowlistPolicyInterface.encodeFunctionData("setContractAccess", [
        groupId,
        target,
        allowed,
      ]);
    },
    decode: (data): MaybeDecoded<AllowlistPolicyChange> => {
      if (
        typeof data !== "string" ||
        !isOfSelector(data, "setContractAccess")
      ) {
        return data;
      }
      const [groupId, target, allowed] =
        allowlistPolicyInterface.decodeFunctionData("setContractAccess", data);

      return {
        type: SET_CONTRACT_ACCESS_POLICY_TAG,
        groupId,
        target,
        allowed,
      };
    },
  },
};

export function encodeAllowlistPolicyChange(
  change: AllowlistPolicyChange,
): string {
  switch (change.type) {
    case SET_ACCESS_LIST_POLICY_TAG:
      return ENCODERS[change.type].encode(change);
    case SET_CONTRACT_ACCESS_POLICY_TAG:
      return ENCODERS[change.type].encode(change);
  }
}

export function decodeAllowlistPolicyChanges(calls: string[]) {
  const allDecoders: DecodeFunction<AllowlistPolicyChange>[] = Object.values(
    ENCODERS,
  ).map((x) => x.decode);

  return bind<AllowlistPolicyChange>(allDecoders)(calls).flatMap((x) => {
    // If `x` is a string, we couldn't deserialize it.
    if (typeof x === "string") return [];
    return [x];
  });
}

export type AllowlistPolicyChangeTag = keyof AllowlistPolicyChanges;
export const ALLOWLIST_POLICY_CHANGE_TAGS = Object.keys(ENCODERS);
