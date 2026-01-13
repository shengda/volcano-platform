import {
  OperationType,
  TransactionOptions,
  TransactionResult,
} from "@safe-global/safe-core-sdk-types";
import {
  PolicyChange,
  MetaTransactionData,
  policyManagerInterface,
  spendingLimitPolicyInterface,
  getContractAddress,
  isSpendingLimitPolicyChange,
  isPolicyManagerChange,
  createSafeTx,
  DelegateTxData,
  getProvider,
  DomainData,
  HashedSafeTransaction,
  HashedDelegateTransaction,
  isAllowlistPolicyChange,
  allowlistPolicyInterface,
  swapPolicyInterface,
  isSwapPolicyChange,
  PolicyContractType,
  NATIVE_CURRENCY_ADDRESS,
} from "../..";
import {
  decodeMulti as decodeMultiSend,
  encodeMulti as encodeMultiSend,
} from "ethers-multisend";
import { decodeMultiCallData } from "../../safe/multi-call";
import {
  decodeSpendingLimitPolicyChanges,
  encodeSpendingLimitPolicyChange,
} from "../spending-limit-policy";
import {
  decodePolicyManagerChanges,
  encodePolicyManagerChange,
} from "../policy-manager";
import { ChainId } from "../../types/ChainId";
import {
  SuggestsPolicyManagerAddress,
  SuggestsSpendingLimitPolicyAddress,
} from "../../options";
import { Address } from "../../types/Address";
import { AbiCoder, ContractTransactionResponse, Signer } from "ethers";
import { SafeSignature, buildSignatureBytes } from "@gnosis.pm/safe-contracts";
import { ERC20__factory, PolicyManager__factory } from "@fountain/solidity";
import { TransactionHash } from "../../types/TransactionHash";
import { generateDelegateTxHash } from "../verify";
import { preparePolicyProofs } from "../utils";
import {
  decodeAllowlistPolicyChanges,
  encodeAllowlistPolicyChange,
} from "../allowlist-policy";
import {
  decodeSwapPolicyChanges,
  encodeSwapPolicyChange,
} from "../swap-limit-policy";
import { getGraphQlClient } from "../../singletons/graphql";
import { DELEGATE_TX_EXECUTION_LOGS } from "./docs";
import { DelegateTxExecutionEvent } from "./types";
import { LOG } from "../../logs/logger";

const tokenInterface = ERC20__factory.createInterface();

/**
 * Creates a transaction to update the policy based on the provided changes.
 * @param txDiff - An array of PolicyChange objects representing the changes to
 *   be made as transaction data.
 * @param proposedState - The proposed state of the policy manager and policy
 *   contracts.
 * @param safeAddress - The address of the safe.
 * @param chainId - The chain ID.
 * @returns A Promise that resolves to a TransactionFromDB object representing
 *   the created transaction.
 */
export async function createUpdatePolicyTx({
  chainId,
  safeAddress,
  txDiff,
  nonce,
}: {
  chainId: ChainId;
  safeAddress: Address;
  txDiff: PolicyChange[];
  nonce: number;
}): Promise<HashedSafeTransaction> {
  // encode multi send data
  const multiSendTransactionData: MetaTransactionData =
    encodeMultiSendPolicyChange(chainId, txDiff);

  const safeTransactionData = {
    nonce: nonce,
    operation: multiSendTransactionData.operation,
    to: multiSendTransactionData.to,
    value: multiSendTransactionData.value,
    data: multiSendTransactionData.data,
  };

  const { safeTx, safeTxHash } = await createSafeTx(
    chainId,
    safeAddress,
    safeTransactionData,
  );

  return {
    safeTx,
    safeTxHash,
  };
}

/**
 * Decodes the policy changes from a multi-send transaction data.
 * @description Loops through a multi-send transaction data and decodes the associated multi-call data based on the "to" address.
 * @param data - The multi-send transaction data.
 * @param chainId - The chain ID.
 * @returns An array of policy changes.
 */
export function decodeMultiSendPolicyChange(
  data: string,
  chainId: ChainId,
): PolicyChange[] {
  const multiSends = decodeMultiSend(data); // each one is a multiCall OperationType.CALL

  const changes: PolicyChange[] = [];

  for (const multiCall of multiSends) {
    const contractAddress = multiCall.to;
    const calls = decodeMultiCallData(multiCall.data);

    if (contractAddress === getContractAddress(chainId, "policyManager")) {
      changes.push(...decodePolicyManagerChanges(calls));
    } else if (contractAddress === getContractAddress(chainId, "spending")) {
      changes.push(...decodeSpendingLimitPolicyChanges(calls));
    } else if (
      contractAddress === getContractAddress(chainId, "allowlistPolicy")
    ) {
      changes.push(...decodeAllowlistPolicyChanges(calls));
    } else if (
      contractAddress === getContractAddress(chainId, "swapLimitPolicy")
    ) {
      changes.push(...decodeSwapPolicyChanges(calls));
    }
  }

  return changes;
}

/**
 * Encodes the policy changes into a single multi-send transaction data.
 * @param txDiff - The policy changes to encode.
 * @returns The encoded multi-send meta-transaction data.
 */
export function encodeMultiSendPolicyChange(
  chainId: ChainId,
  txDiff: PolicyChange[],
  options?: SuggestsSpendingLimitPolicyAddress & SuggestsPolicyManagerAddress,
): MetaTransactionData {
  const multiSendData: MetaTransactionData[] = [];

  // encode policy manager multi calls
  const policyManagerMultiCalls: string[] = [];
  for (const policy of txDiff) {
    if (!isPolicyManagerChange(policy)) continue;

    policyManagerMultiCalls.push(encodePolicyManagerChange(policy));
  }
  if (policyManagerMultiCalls.length > 0) {
    const policyManagerAddress =
      options?.policyManagerAddress ??
      getContractAddress(chainId, "policyManager");

    const data = policyManagerInterface.encodeFunctionData("multicall", [
      policyManagerMultiCalls,
    ]);
    const metaTxnData: MetaTransactionData = {
      operation: OperationType.Call,
      to: policyManagerAddress,
      value: "0x00",
      data,
    };
    multiSendData.push(metaTxnData);
  }

  // encode spending limit policy multi calls
  const spendingLimitPolicyMultiCalls: string[] = [];
  for (const policy of txDiff) {
    if (!isSpendingLimitPolicyChange(policy)) continue;

    spendingLimitPolicyMultiCalls.push(encodeSpendingLimitPolicyChange(policy));
  }
  if (spendingLimitPolicyMultiCalls.length > 0) {
    const spendingLimitPolicyAddress =
      options?.spendingLimitPolicyAddress ??
      getContractAddress(chainId, "spending");

    const data = spendingLimitPolicyInterface.encodeFunctionData("multicall", [
      spendingLimitPolicyMultiCalls,
    ]);
    const metaTxnData: MetaTransactionData = {
      operation: OperationType.Call,
      to: spendingLimitPolicyAddress,
      value: "0x00",
      data,
    };
    multiSendData.push(metaTxnData);
  }

  // encode allowlist policy multi calls
  const allowlistPolicyMultiCalls: string[] = [];
  for (const policy of txDiff) {
    if (!isAllowlistPolicyChange(policy)) continue;

    allowlistPolicyMultiCalls.push(encodeAllowlistPolicyChange(policy));
  }
  if (allowlistPolicyMultiCalls.length > 0) {
    const allowlistPolicyAddress = getContractAddress(
      chainId,
      "allowlistPolicy",
    );

    const data = allowlistPolicyInterface.encodeFunctionData("multicall", [
      allowlistPolicyMultiCalls,
    ]);
    const metaTxnData: MetaTransactionData = {
      operation: OperationType.Call,
      to: allowlistPolicyAddress,
      value: "0x00",
      data,
    };
    multiSendData.push(metaTxnData);
  }

  // encode swap policy multi calls
  const swapPolicyMultiCalls: string[] = [];
  for (const policy of txDiff) {
    if (!isSwapPolicyChange(policy)) continue;
    swapPolicyMultiCalls.push(encodeSwapPolicyChange(policy));
  }
  if (swapPolicyMultiCalls.length > 0) {
    const swapPolicyAddress = getContractAddress(chainId, "swapLimitPolicy");

    const data = swapPolicyInterface.encodeFunctionData("multicall", [
      swapPolicyMultiCalls,
    ]);
    const metaTxnData: MetaTransactionData = {
      operation: OperationType.Call,
      to: swapPolicyAddress,
      value: "0x00",
      data,
    };
    multiSendData.push(metaTxnData);
  }

  // encode multi send data
  const multiSendTransactionData: MetaTransactionData =
    encodeMultiSend(multiSendData);

  return multiSendTransactionData;
}

export const createDelegateTxHash = (
  chainId: ChainId,
  delegateTx: DelegateTxData,
): TransactionHash => {
  const domain: DomainData = {
    chainId: chainId,
    verifyingContract: getContractAddress(chainId, "policyManager"),
  };
  return TransactionHash.ofStringOrThrow(
    generateDelegateTxHash(domain, delegateTx),
  );
};

export const createDelegateSmartContractTx = ({
  chainId,
  safeAddress,
  groupId,
  delegateAddress,
  to,
  value,
  data,
  transactionIndex,
  operation = OperationType.Call,
}: {
  chainId: ChainId;
  safeAddress: Address;
  groupId: string;
  delegateAddress: Address;
  to: Address;
  value: string;
  data: string;
  operation?: OperationType;
  transactionIndex: bigint;
}): HashedDelegateTransaction => {
  const delegateTx: DelegateTxData = {
    safe: safeAddress,
    delegate: delegateAddress,
    groupId: groupId,
    to: to,
    data: data,
    value: value,
    operation,
    transactionIndex: transactionIndex.toString(),
  };

  const delegateTxHash = createDelegateTxHash(chainId, delegateTx);

  return {
    delegateTx: delegateTx,
    delegateTxHash: delegateTxHash,
  };
};

export function createDelegateTransferTx({
  chainId,
  safeAddress,
  groupId,
  delegateAddress,
  tokenAddress,
  toAddress,
  amount,
  transactionIndex,
}: {
  chainId: ChainId;
  safeAddress: Address;
  groupId: string;
  delegateAddress: Address;
  tokenAddress: Address;
  toAddress: Address;
  amount: bigint;
  transactionIndex: bigint;
}): HashedDelegateTransaction {
  let to: Address;
  let value: string;
  let data: string;

  if (tokenAddress === NATIVE_CURRENCY_ADDRESS) {
    to = toAddress;
    value = amount.toString();
    data = "0x";
  } else {
    to = tokenAddress;
    value = "0x0";
    data = tokenInterface.encodeFunctionData("transfer", [toAddress, amount]);
  }

  const delegateTx: DelegateTxData = {
    safe: safeAddress,
    delegate: delegateAddress,
    groupId: groupId,
    to: to,
    data: data,
    value: value,
    operation: 0,
    transactionIndex: transactionIndex.toString(),
  };

  const delegateTxHash = createDelegateTxHash(chainId, delegateTx);

  return {
    delegateTx: delegateTx,
    delegateTxHash: delegateTxHash,
  };
}

const executeDelegateTransaction = async ({
  chainId,
  policies,
  policyProof,
  executor,
  delegateTx,
  delegateSignature,
  ownerSignatures,
  txOptions,
}: Readonly<{
  chainId: ChainId;
  policies: Address[];
  policyProof: string;
  executor: Signer;
  delegateTx: DelegateTxData;
  delegateSignature: string;
  ownerSignatures: string;
  txOptions?: TransactionOptions;
}>): Promise<ContractTransactionResponse> => {
  const provider = getProvider(chainId);
  if (!provider) {
    throw new Error("Provider not found");
  }
  const policyManagerAddress = getContractAddress(chainId, "policyManager");
  const policyManagerContract = PolicyManager__factory.connect(
    policyManagerAddress,
    executor,
  );
  return policyManagerContract.executeDelegateTx(
    {
      safe: delegateTx.safe,
      delegate: delegateTx.delegate,
      groupId: delegateTx.groupId,
      policies: policies,
      policyProof: policyProof,
      action: {
        transaction: {
          to: delegateTx.to,
          value: delegateTx.value,
          data: delegateTx.data,
          operation: delegateTx.operation,
        },
        transactionIndex: delegateTx.transactionIndex,
      },
      delegateSignature: delegateSignature,
      ownerSignatures: ownerSignatures,
    },
    {
      ...txOptions,
    },
  );
};

export const prepareProofsAndExecuteDelegateTx = async ({
  chainId,
  executor,
  delegateTx,
  delegateSignature,
  ownerSignatures,
  policyProofKeyOverride,
  allowedPolicyTypes,
  txOptions,
}: Readonly<{
  chainId: ChainId;
  executor: Signer;
  delegateTx: DelegateTxData;
  delegateSignature?: string;
  ownerSignatures?: SafeSignature[];
  policyProofKeyOverride?: Address;
  allowedPolicyTypes?: PolicyContractType[];
  txOptions?: TransactionOptions;
}>): Promise<TransactionResult> => {
  const policiesAndProofs = await preparePolicyProofs({
    delegateTx,
    chainId,
    keyOverride: policyProofKeyOverride,
    allowedPolicyTypes,
  });

  if (!policiesAndProofs.result.length) {
    LOG.warn("No proofs provided for a delegate transaction");
  }

  const combinedSignatures = ownerSignatures
    ? buildSignatureBytes(ownerSignatures)
    : "0x";

  let policyProof: string;
  if (!policiesAndProofs.isMulti) {
    // Single transaction
    policyProof = AbiCoder.defaultAbiCoder().encode(
      ["bytes[]"],
      [policiesAndProofs.result.map((policyAndProof) => policyAndProof.proof)],
    );
  } else {
    // Batch transaction
    policyProof = AbiCoder.defaultAbiCoder().encode(
      ["bytes[][]"],
      [
        policiesAndProofs.result.map((txProofs) =>
          txProofs.map((policyAndProof) => policyAndProof.proof),
        ),
      ],
    );
  }

  // i think this assumes that when building a isMulti set of proofs
  // we have the same set of policies and ordering for each tx
  const policies = (
    policiesAndProofs.isMulti
      ? policiesAndProofs.result[0]!
      : policiesAndProofs.result
  ).map((policyAndProof) => policyAndProof.policy);

  const response = await executeDelegateTransaction({
    chainId: chainId,
    policies,
    policyProof,
    executor: executor,
    delegateTx: delegateTx,
    delegateSignature: delegateSignature ?? "0x",
    ownerSignatures: combinedSignatures,
    txOptions,
  });

  return {
    hash: response.hash,
    transactionResponse: response,
  };
};

export const getDelegateTxExecutionDetails = async ({
  chainId,
  safeAddress,
  delegateTxHash,
}: Readonly<{
  chainId: ChainId;
  safeAddress: Address;
  delegateTxHash: TransactionHash;
}>): Promise<
  | {
      isSuccessful: boolean;
      transactionHash: TransactionHash;
      timestamp: Date;
    }
  | undefined
> => {
  const client = getGraphQlClient(chainId);
  if (!client) {
    throw new Error("GraphQL client not found");
  }

  const result = (await client.request(DELEGATE_TX_EXECUTION_LOGS, {
    safeAddress: safeAddress.toString(),
    delegateTxHash: delegateTxHash.toString(),
  })) as {
    delegateTxExecutionSuccesses: DelegateTxExecutionEvent[];
    delegateTxExecutionFailures: DelegateTxExecutionEvent[];
  };

  const successLogs = result.delegateTxExecutionSuccesses;
  const failureLogs = result.delegateTxExecutionFailures;

  const log = successLogs[0] || failureLogs[0];

  if (log) {
    return {
      isSuccessful: successLogs.length > 0,
      transactionHash: TransactionHash.ofStringOrThrow(log.transactionHash),
      timestamp: new Date(parseInt(log.blockTimestamp.toString()) * 1000),
    };
  }

  return undefined;
};
