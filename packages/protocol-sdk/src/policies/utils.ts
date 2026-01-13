import {
  DelegateTxData,
  FunctionAccessTupleType,
  getAllSpendingLimits,
  getAllSwapLimits,
  getContractAddress,
  GetPolicyProofArgs,
  GetPolicyProofArgsKeyOptional,
  GetPolicyProofArgsKeyRequired,
  NATIVE_CURRENCY_ADDRESS,
  PolicyAndProof,
  PolicyAndProofResult,
  PolicyContractType,
  PolicyProofConfig,
} from "..";
import {
  SpendingLimitTupleType,
  TimePeriod,
} from "./spending-limit-policy/types";
import { Address } from "../types/Address";
import { AbiCoder } from "ethers";
import { getAllAllowlistPolicies } from "../indexing/policies/getAllowlistPolicies";
import { comparing } from "@fountain/common/src/Comparator";
import { SwapLimitTupleType } from "./swap-limit-policy";
import { isNotNullish } from "@fountain/common/src/Undefined";
import { decodeMulti } from "ethers-multisend";
import { getIsBatchTransaction } from "../transactions/utils";
import { ZERO_EX_PROXY } from "../networks";
import { LOG } from "../logs/logger";

const defaultAbiCoder = AbiCoder.defaultAbiCoder();
export const EMPTY_PROOF = defaultAbiCoder.encode(["bytes[]"], [[]]);

export const getSpendingLimitPolicyProofs = async ({
  key,
  chainId,
  delegateTx,
}: GetPolicyProofArgsKeyRequired) => {
  const allSpendingLimits = await getAllSpendingLimits(
    delegateTx.groupId,
    chainId,
  );

  if (!allSpendingLimits.size) {
    return EMPTY_PROOF;
  }

  const tokenSpendingLimits = allSpendingLimits.get(key);
  if (tokenSpendingLimits === undefined) {
    return EMPTY_PROOF;
  }

  const policyProofs = AbiCoder.defaultAbiCoder().encode(
    [`${SpendingLimitTupleType}[]`],
    [
      tokenSpendingLimits.map((limit) => [
        limit.valueLimit,
        TimePeriod.format(limit.timePeriod),
        limit.approvals,
      ]),
    ],
  );
  return policyProofs;
};

export const getAllowlistPolicyProofs = async ({
  key,
  delegateTx,
  chainId,
}: GetPolicyProofArgsKeyRequired) => {
  const allCallPolicies = await getAllAllowlistPolicies(
    delegateTx.groupId,
    chainId,
  );

  if (!allCallPolicies.size) {
    return EMPTY_PROOF;
  }
  // TODO: include function selectors here?
  const targetAddress = Address.ofStringOrThrow(key);

  const callPoliciesForTarget = allCallPolicies.get(targetAddress);
  if (callPoliciesForTarget === undefined) {
    return EMPTY_PROOF;
  }

  const policyProofs = AbiCoder.defaultAbiCoder().encode(
    [`${FunctionAccessTupleType}[]`],
    [callPoliciesForTarget.functionAccesses],
  );

  return policyProofs;
};

export const getSwapPolicyProofs = async ({
  key: inputToken,
  chainId,
  delegateTx,
}: GetPolicyProofArgsKeyRequired) => {
  const allSwapLimits = await getAllSwapLimits(delegateTx.groupId, chainId);

  if (!allSwapLimits.size) {
    return EMPTY_PROOF;
  }

  const swapLimitsForInputToken = allSwapLimits.get(inputToken);
  if (swapLimitsForInputToken === undefined) {
    return EMPTY_PROOF;
  }

  const policyProofs = AbiCoder.defaultAbiCoder().encode(
    [`${SwapLimitTupleType}[]`],
    [
      swapLimitsForInputToken.map((limit) => [
        limit.inputTokenAmount,
        limit.outputToken,
        TimePeriod.format(limit.timePeriod),
      ]),
    ],
  );

  return policyProofs;
};

const formatSpendingProofFetcherArgs = (delegateTx: DelegateTxData) => {
  return Address.ofStringOrThrow(
    delegateTx.data === "0x" ? NATIVE_CURRENCY_ADDRESS : delegateTx.to,
  );
};
const formatAllowlistProofFetcherArgs = (delegateTx: DelegateTxData) => {
  return Address.ofStringOrThrow(delegateTx.to);
};
const formatSwapProofFetcherArgs = (
  delegateTx: DelegateTxData,
  keyOverride: Address | undefined,
) => {
  delegateTx; // TODO type args such that we don't have to do this
  if (!keyOverride) {
    LOG.warn("Need a key for input token for swap");
    return undefined;
  }
  return keyOverride;
};

export const POLICY_PROOFS = [
  {
    policy: "spending",
    keyFetcher: formatSpendingProofFetcherArgs,
    getPolicyProofs: getSpendingLimitPolicyProofs,
  },
  {
    policy: "allowlistPolicy",
    keyFetcher: formatAllowlistProofFetcherArgs,
    getPolicyProofs: getAllowlistPolicyProofs,
  },
  {
    policy: "swapLimitPolicy",
    keyFetcher: formatSwapProofFetcherArgs,
    getPolicyProofs: getSwapPolicyProofs,
  },
] satisfies PolicyProofConfig[];

const prepareIndividualPolicyProof = async ({
  config,
  delegateTx,
  chainId,
  keyOverride,
  // NEED TO PROVIDE A KEYOVERRIDE FOR SWAP POLICY PROOF (INPUT TOKEN)
}: GetPolicyProofArgsKeyOptional & {
  config: PolicyProofConfig;
  keyOverride?: Address;
}) => {
  const key = config.keyFetcher(delegateTx, keyOverride);
  if (!key) {
    return EMPTY_PROOF;
  }
  return await config.getPolicyProofs({
    delegateTx,
    key,
    chainId,
  });
};

export const preparePolicyProofsForSingleTx = async ({
  delegateTx,
  chainId,
  keyOverride,
  allowedPolicyTypes,
}: GetPolicyProofArgs & {
  keyOverride?: Address;
  allowedPolicyTypes?: PolicyContractType[];
}): Promise<PolicyAndProof[]> => {
  const proofPromises = POLICY_PROOFS.filter((policyDetails) => {
    if (allowedPolicyTypes) {
      return allowedPolicyTypes.includes(policyDetails.policy);
    }
    return true;
  }).map((policyDetails) =>
    prepareIndividualPolicyProof({
      config: policyDetails!,
      keyOverride,
      delegateTx,
      chainId,
    }).then((policyProofs) => {
      return {
        policy: getContractAddress(chainId, policyDetails.policy),
        proof: policyProofs,
      };
    }),
  );

  const contractsAndProofs = (await Promise.all(proofPromises))
    .filter(isNotNullish)
    .toSorted(comparing((p) => p.policy));

  return contractsAndProofs;
};

export const preparePolicyProofs = async ({
  delegateTx,
  chainId,
  keyOverride,
  allowedPolicyTypes,
}: GetPolicyProofArgs & {
  keyOverride?: Address;
  allowedPolicyTypes?: PolicyContractType[];
}): Promise<PolicyAndProofResult> => {
  if (
    !getIsBatchTransaction({
      chainId,
      toAddress: Address.ofStringOrThrow(delegateTx.to),
    })
  ) {
    // Single transaction
    return {
      isMulti: false,
      result: await preparePolicyProofsForSingleTx({
        delegateTx,
        chainId,
        keyOverride,
        allowedPolicyTypes,
      }),
    };
  }

  // Batch transaction
  const transactions = decodeMulti(delegateTx.data);
  return {
    isMulti: true,
    result: await Promise.all(
      transactions.map((tx) => {
        const isSwap = tx.to === ZERO_EX_PROXY;
        return preparePolicyProofsForSingleTx({
          delegateTx: {
            ...delegateTx,
            ...tx,
          },
          chainId,
          keyOverride: isSwap ? keyOverride : undefined,
          allowedPolicyTypes,
        });
      }),
    ),
  };
};
