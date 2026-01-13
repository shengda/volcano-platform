import { getPolicyRulesBulkWithSafeBackup } from "./getPolicyRulesBulk";
import { PoliciesAndApprovalsRequired } from "./types";
import { unreachable } from "@fountain/common/src/Assert";
import { AssertTrue, Equals } from "@fountain/common/src/TypeAssertions";
import {
  ALLOW_ALL_ADDRESS,
  ALLOW_ALL_VALUE,
  decodeTransferData,
  getSpentByDelegate,
  getSwappedByDelegate,
} from "@fountain/protocol-sdk";
import { getIsBatchTransaction } from "@fountain/protocol-sdk/src/transactions/utils";
import { Address } from "@fountain/protocol-sdk/src/types/Address";
import { ChainId } from "@fountain/protocol-sdk/src/types/ChainId";
import { decodeMulti } from "ethers-multisend";

export type DelegateTransactionType =
  | "DelegateTransfer"
  | "DelegateSwap"
  | "DelegateSmartContractTransaction"
  | "DelegateBatchTransaction";

type GetRecommendedPolicyForTypeInput = {
  chainId: ChainId;
  safeAddress: Address;
  delegateAddress: Address;
} & (
  | {
      __typename: "DelegateSmartContractTransaction";
      txData: {
        to: Address;
        value: string;
        data: string;
      };
    }
  | {
      __typename: "DelegateBatchTransaction";
      txData: {
        value: string;
        data: string;
      };
    }
  | {
      __typename: "DelegateTransfer";
      txData: {
        to: Address;
        value: string;
      };
      transfer: {
        tokenAddress: Address;
        toAddress: Address;
        amount: bigint;
      };
    }
  | {
      __typename: "DelegateSwap";
      swap: {
        sellToken: Address;
        buyToken: Address;
        sellAmount: bigint;
        buyAmount: bigint | null;
      };
    }
);

type __Assert__Policy_Input_Type_Equal_Graphql_Definition = AssertTrue<
  Equals<
    GetRecommendedPolicyForTypeInput["__typename"],
    DelegateTransactionType
  >
>;

export const getRecommendedPolicyForType = async (
  input: GetRecommendedPolicyForTypeInput,
): Promise<Readonly<PoliciesAndApprovalsRequired> | undefined> => {
  switch (input.__typename) {
    case "DelegateSmartContractTransaction":
      return getRecommendedSmartContractTransactionPolicy({
        chainId: input.chainId,
        safeAddress: input.safeAddress,
        delegateAddress: input.delegateAddress,
        contractAddress: input.txData.to,
        data: input.txData.data,
        value: input.txData.value,
      });
    case "DelegateBatchTransaction":
      return getRecommendedBatchTransactionPolicy({
        chainId: input.chainId,
        safeAddress: input.safeAddress,
        delegateAddress: input.delegateAddress,
        data: input.txData.data,
        value: input.txData.value,
      });
    case "DelegateTransfer":
      return getRecommendedTransferPolicy({
        chainId: input.chainId,
        safeAddress: input.safeAddress,
        delegateAddress: input.delegateAddress,
        tokenAddress: input.transfer.tokenAddress,
        toAddress: input.transfer.toAddress,
        spendAmount: input.transfer.amount,
      });
    case "DelegateSwap":
      return getRecommendedSwapPolicy({
        chainId: input.chainId,
        safeAddress: input.safeAddress,
        delegateAddress: input.delegateAddress,
        sellToken: input.swap.sellToken,
        buyToken: input.swap.buyToken,
        sellAmount: input.swap.sellAmount,
        buyAmount: input.swap.buyAmount,
      });
    default:
      unreachable(input);
      throw new Error("Unknown delegate transaction type");
  }
};

export const getRecommendedTransferPolicy = async (props: {
  chainId: ChainId;
  safeAddress: Address;
  delegateAddress: Address;
  tokenAddress: Address;
  toAddress: Address;
  spendAmount: bigint;
}): Promise<Readonly<PoliciesAndApprovalsRequired> | undefined> => {
  const policies = await getRecommendedTransferPolicies(props);
  return policies?.[0];
};

export const getRecommendedTransferPolicies = async ({
  chainId,
  safeAddress,
  delegateAddress,
  tokenAddress,
  toAddress,
  spendAmount,
}: {
  chainId: ChainId;
  safeAddress: Address;
  delegateAddress: Address;
  tokenAddress: Address;
  toAddress: Address;
  spendAmount: bigint;
}): Promise<Readonly<PoliciesAndApprovalsRequired[]> | undefined> => {
  const allPolicyRules = await getPolicyRulesBulkWithSafeBackup({
    chainId,
    safeAddress,
  });

  const delegatePolicyRules = allPolicyRules.filter((rule) => {
    const hasDelegate = rule.delegates.includes(delegateAddress);
    const tokenControls = rule.transferControls.filter(
      (control) =>
        control.tokenAddress === tokenAddress &&
        (control.destinations.includes(toAddress) ||
          control.destinations.includes(ALLOW_ALL_ADDRESS)),
    );
    return hasDelegate && tokenControls.length > 0;
  });
  if (delegatePolicyRules.length === 0) {
    return undefined;
  }

  const delegateSpent = await getSpentByDelegate(
    chainId,
    delegateAddress,
    tokenAddress,
    safeAddress,
  );

  const policiesAndApprovalsRequired: PoliciesAndApprovalsRequired[] = [];
  for (const rule of delegatePolicyRules) {
    const tokenControls = rule.transferControls.filter(
      (control) =>
        control.tokenAddress === tokenAddress &&
        (control.destinations.includes(toAddress) ||
          control.destinations.includes(ALLOW_ALL_ADDRESS)),
    );
    for (const control of tokenControls) {
      let maxApprovals = 0n;
      // finds the most restrictive spending limit (highest approval threshold) for the current control
      for (const spendingLimit of control.spendingLimits) {
        // if a spending limit is exceeded
        if (
          (spendingLimit.timePeriod === "Daily" &&
            delegateSpent.dailySpent + spendAmount >
              spendingLimit.valueLimit) ||
          (spendingLimit.timePeriod === "Weekly" &&
            delegateSpent.weeklySpent + spendAmount >
              spendingLimit.valueLimit) ||
          (spendingLimit.timePeriod === "Monthly" &&
            delegateSpent.monthlySpent + spendAmount > spendingLimit.valueLimit)
        ) {
          // then increase the lower bound on max approvals needed
          if (maxApprovals <= spendingLimit.approvals) {
            maxApprovals = spendingLimit.approvals;
          }
        }
      }
      policiesAndApprovalsRequired.push({
        recommendedPolicy: rule,
        confirmationsRequired: maxApprovals,
      });
    }
  }

  // sort from lowest confirmations required to highest
  return policiesAndApprovalsRequired.sort((a, b) => {
    return Number(a.confirmationsRequired - b.confirmationsRequired);
  });
};

export const getRecommendedBatchTransactionPolicy = async (props: {
  chainId: ChainId;
  safeAddress: Address;
  delegateAddress: Address;
  data: string;
  value: string;
}): Promise<Readonly<PoliciesAndApprovalsRequired> | undefined> => {
  const policies = await getRecommendedBatchTransactionPolicies(props);

  return policies?.[0];
};

export const getRecommendedBatchTransactionPolicies = async ({
  chainId,
  safeAddress,
  data,
  delegateAddress,
}: {
  chainId: ChainId;
  safeAddress: Address;
  data: string;
  delegateAddress: Address;

  value: string;
}): Promise<Readonly<PoliciesAndApprovalsRequired[]> | undefined> => {
  const decodedData = decodeMulti(data);

  const allPoliciesAndApprovalsRequired: Readonly<
    PoliciesAndApprovalsRequired[]
  >[] = [];
  await Promise.all(
    decodedData.map(async (tx) => {
      // check if transfer
      let decodedTransferData;
      try {
        decodedTransferData = decodeTransferData({
          to: Address.ofStringOrThrow(tx.to),
          value: BigInt(tx.value),
          data: tx.data,
        });
      } catch (_) {
        // empty
      }

      let decodedSwapData;
      if (!decodedTransferData) {
        try {
          // const decodedSwapData = decodeSwapPolicy([tx.data]);
        } catch (_) {
          // empty
        }
      }

      let _policiesAndApprovalsRequired:
        | Readonly<PoliciesAndApprovalsRequired[]>
        | undefined;

      if (decodedTransferData) {
        const details = decodeTransferData({
          to: Address.ofStringOrThrow(tx.to),
          value: BigInt(tx.value),
          data: tx.data,
        });
        _policiesAndApprovalsRequired = await getRecommendedTransferPolicies({
          chainId,
          safeAddress,
          delegateAddress,
          tokenAddress: details.tokenAddress,
          toAddress: details.toAddress,
          spendAmount: details.amount,
        });
      } else if (decodedSwapData) {
        _policiesAndApprovalsRequired = await getRecommendedSwapPolicies({
          chainId,
          safeAddress,
          delegateAddress,
          sellToken: decodedSwapData.sellToken as Address,
          buyToken: decodedSwapData.buyToken as Address,
          sellAmount: decodedSwapData.sellAmount,
          buyAmount: decodedSwapData.buyAmount,
        });
      } else {
        _policiesAndApprovalsRequired =
          await getRecommendedSmartContractTransactionPolicies({
            chainId,
            safeAddress,
            data: tx.data as `0x${string}`,
            delegateAddress,
            contractAddress: tx.to as Address,
            value: tx.value,
          });
      }

      if (_policiesAndApprovalsRequired) {
        allPoliciesAndApprovalsRequired.push(_policiesAndApprovalsRequired);
      }
    }),
  );

  if (!allPoliciesAndApprovalsRequired.length) {
    return undefined;
  }

  const intersectionOfPoliciesAndApprovalsRequired = [
    ...allPoliciesAndApprovalsRequired.reduce(
      (acc, policiesAndApprovalsRequired) => {
        return acc
          .map((policy) => {
            const matchingPolicy = policiesAndApprovalsRequired.find(
              (otherPolicy) =>
                policy.recommendedPolicy.groupId ===
                otherPolicy.recommendedPolicy.groupId,
            );

            // If a matching policy exists, choose the one with higher confirmationsRequired
            if (matchingPolicy) {
              return Number(matchingPolicy.confirmationsRequired) >
                Number(policy.confirmationsRequired)
                ? matchingPolicy
                : policy;
            }
            return null; // Keep only matching policies
          })
          .filter(Boolean)
          .map((res) => res!);
      },
    ),
  ];

  return intersectionOfPoliciesAndApprovalsRequired.sort((a, b) => {
    return Number(a.confirmationsRequired - b.confirmationsRequired);
  });
};

export const getRecommendedSmartContractTransactionPolicy = async (props: {
  chainId: ChainId;
  safeAddress: Address;
  delegateAddress: Address;
  contractAddress: Address;
  data: string;
  value: string;
}): Promise<Readonly<PoliciesAndApprovalsRequired> | undefined> => {
  const policies = await getRecommendedSmartContractTransactionPolicies(props);

  return policies?.[0];
};

export const getRecommendedSmartContractTransactionPolicies = async ({
  chainId,
  safeAddress,
  delegateAddress,
  data,
  contractAddress,
  value,
}: {
  chainId: ChainId;
  safeAddress: Address;
  data: string;
  delegateAddress: Address;
  contractAddress: Address;
  value: string;
}): Promise<Readonly<PoliciesAndApprovalsRequired[]> | undefined> => {
  if (
    getIsBatchTransaction({ chainId, toAddress: contractAddress }) &&
    !!data
  ) {
    if (!data) {
      throw new Error("Data must be provided when decoding batch transaction");
    } else {
      return await getRecommendedBatchTransactionPolicies({
        chainId,
        safeAddress,
        delegateAddress,
        data,
        value,
      });
    }
  }
  const allPolicyRules = await getPolicyRulesBulkWithSafeBackup({
    chainId,
    safeAddress,
  });
  const delegatePolicyRules = allPolicyRules.filter((rule) => {
    const hasDelegate = rule.delegates.includes(delegateAddress);
    const callControls = rule.allowlistPolicies.filter(
      (control) => control.target === contractAddress,
    );
    return hasDelegate && callControls.length > 0;
  });

  if (delegatePolicyRules.length === 0) {
    return undefined;
  }

  const policiesAndApprovalsRequired: PoliciesAndApprovalsRequired[] = [];

  // TODO: likely have to return multiple policies
  for (const rule of delegatePolicyRules) {
    const callControls = rule.allowlistPolicies.filter(
      (control) => control.target === contractAddress,
    );
    for (const control of callControls) {
      if (control.policyHash === ALLOW_ALL_VALUE) {
        policiesAndApprovalsRequired.push({
          recommendedPolicy: rule,
          confirmationsRequired: 0n,
        });
      } else {
        // check for allowed functions
        const functionSelector = data.slice(0, 10); // first 4 bytes of function data
        if (
          control.functionAccesses.some((func) => func.sig === functionSelector)
        ) {
          policiesAndApprovalsRequired.push({
            recommendedPolicy: rule,
            confirmationsRequired: 0n,
          });
        }
        // TODO: handle multiple call controls
      }
    }
  }

  return policiesAndApprovalsRequired;
};

export const getRecommendedSwapPolicy = async (props: {
  chainId: ChainId;
  safeAddress: Address;
  delegateAddress: Address;
  sellToken: Address;
  buyToken: Address;
  sellAmount: bigint;
  buyAmount: bigint | null;
}): Promise<Readonly<PoliciesAndApprovalsRequired> | undefined> => {
  const policies = await getRecommendedSwapPolicies(props);
  return policies?.[0];
};
export const getRecommendedSwapPolicies = async ({
  chainId,
  safeAddress,
  delegateAddress,
  sellToken,
  buyToken,
  sellAmount,
}: {
  chainId: ChainId;
  safeAddress: Address;
  delegateAddress: Address;
  sellToken: Address;
  buyToken: Address;
  sellAmount: bigint;
  buyAmount: bigint | null;
}): Promise<Readonly<PoliciesAndApprovalsRequired[]> | undefined> => {
  const allPolicyRules = await getPolicyRulesBulkWithSafeBackup({
    chainId,
    safeAddress,
  });
  const delegateSwapped = await getSwappedByDelegate({
    chainId,
    delegateAddress,
    inputTokenAddress: sellToken,
    outputTokenAddress: buyToken,
    safeAddress,
  });

  const delegatePolicyRules = allPolicyRules.filter((rule) => {
    const hasDelegate = rule.delegates.includes(delegateAddress);
    const swapPolicies = rule.swapPolicies.filter(
      (policy) =>
        policy.inputToken.toLowerCase() === sellToken.toLowerCase() &&
        policy.swapLimits.some(
          (limit) => limit.outputToken.toLowerCase() === buyToken.toLowerCase(),
        ),
    );
    return hasDelegate && swapPolicies.length > 0;
  });

  if (delegatePolicyRules.length === 0) {
    return undefined;
  }

  const policiesAndApprovalsRequired: PoliciesAndApprovalsRequired[] = [];
  for (const rule of delegatePolicyRules) {
    const swapPolicies = rule.swapPolicies.filter(
      (policy) =>
        policy.inputToken === sellToken &&
        policy.swapLimits.some((limit) => limit.outputToken === buyToken),
    );
    for (const policy of swapPolicies) {
      // if valid policy found
      if (
        !policy.swapLimits.some(
          // condition checks if any limit is exceeded
          (swapLimit) =>
            (swapLimit.timePeriod === "Daily" &&
              delegateSwapped.dailySwapped + sellAmount >
                swapLimit.inputTokenAmount) ||
            (swapLimit.timePeriod === "Weekly" &&
              delegateSwapped.weeklySwapped + sellAmount >
                swapLimit.inputTokenAmount) ||
            (swapLimit.timePeriod === "Monthly" &&
              delegateSwapped.monthlySwapped + sellAmount >
                swapLimit.inputTokenAmount),
        )
      ) {
        // this assumes that only one policy has to be satisfied if there are multiple swap policies for the same token pair
        policiesAndApprovalsRequired.push({
          recommendedPolicy: rule,
          confirmationsRequired: 0n,
        });
      }
    }
  }

  return policiesAndApprovalsRequired.sort((a, b) => {
    return Number(a.confirmationsRequired - b.confirmationsRequired);
  });
};
