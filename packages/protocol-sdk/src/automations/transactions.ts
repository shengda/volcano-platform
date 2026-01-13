import { OperationType } from "@safe-global/safe-core-sdk-types";
import { Signer, ethers } from "ethers";
import { HashedSafeTransaction } from "../transactions";
import { Address } from "../types/Address";
import { ChainId } from "../types/ChainId";
import {
  AutomationRequest,
  encodeAutomationManagerAction,
  CREATE_AUTOMATION_TAG,
  CANCEL_AUTOMATION_TAG,
  OnchainResolverNode,
  GelatoModuleData,
  CREATE_OFFCHAIN_AUTOMATION_TAG,
  OffchainAutomationRequest,
} from "./types";
import {
  NATIVE_CURRENCY_ADDRESS,
  Operation,
  Transfer,
  Tx,
  createSafeTx,
  getContractAddress,
  tokenInterface,
} from "..";
import { ResolverNode, encodeOnchainResolver } from "./trigger-resolvers";
import { Trigger, encodeTrigger } from "./triggers";
import { TransactionHash } from "../types/TransactionHash";
import { AutomationManager__factory } from "@fountain/solidity";
import { MaxUint256 } from "ethers";

const defaultAbiCoder = ethers.AbiCoder.defaultAbiCoder();

export const createStartOnchainAutomationTx = async ({
  chainId,
  safeAddress,
  nonce,
  request,
}: {
  chainId: ChainId;
  safeAddress: Address;
  nonce: bigint;
  request: AutomationRequest;
}): Promise<HashedSafeTransaction> => {
  const data = encodeAutomationManagerAction({
    type: CREATE_AUTOMATION_TAG,
    request,
  });
  const createAutomationData = {
    nonce: Number(nonce),
    operation: OperationType.Call,
    to: getContractAddress(chainId, "automationManager"),
    value: "0",
    data,
  };
  return await createSafeTx(chainId, safeAddress, createAutomationData);
};

export const createStartOffchainAutomationTx = async ({
  chainId,
  safeAddress,
  nonce,
  request,
}: {
  chainId: ChainId;
  safeAddress: Address;
  nonce: bigint;
  request: OffchainAutomationRequest;
}): Promise<HashedSafeTransaction> => {
  const data = encodeAutomationManagerAction({
    type: CREATE_OFFCHAIN_AUTOMATION_TAG,
    request,
  });
  const createAutomationData = {
    nonce: Number(nonce),
    operation: OperationType.Call,
    to: getContractAddress(chainId, "automationManager"),
    value: "0",
    data,
  };
  return await createSafeTx(chainId, safeAddress, createAutomationData);
};

export const createAutomatedTransferTx = async ({
  chainId,
  safeAddress,
  nonce,
  transfer,
  resolverNodes,
  maxExecutions,
  singleExec,
  trigger,
  approvers,
  feeToken,
  deadline,
}: {
  chainId: ChainId;
  safeAddress: Address;
  nonce: bigint;
  transfer: Transfer;
  resolverNodes: ResolverNode[];
  maxExecutions?: bigint;
  deadline?: bigint;
  singleExec: boolean;
  trigger: Trigger;
  approvers: Address[];
  feeToken: Address;
}): Promise<HashedSafeTransaction> => {
  let value: string;
  let data: string;
  let to: Address;

  if (transfer.tokenAddress === NATIVE_CURRENCY_ADDRESS) {
    value = transfer.amount.toString();
    data = "0x";
    to = transfer.toAddress;
  } else {
    value = "0";
    data = tokenInterface.encodeFunctionData("transfer", [
      transfer.toAddress,
      transfer.amount,
    ]);
    to = transfer.tokenAddress;
  }
  const transaction: Tx = {
    to,
    data,
    value,
    operation: Operation.Call,
  };
  const triggerResolverTree: OnchainResolverNode[] = resolverNodes.map((node) =>
    encodeOnchainResolver(chainId, node),
  );
  // Always include RESOLVER and PROXY
  const moduleData: GelatoModuleData = {
    modules: ["Resolver", "Proxy"],
    args: ["0x", "0x"],
  };
  if (singleExec) {
    moduleData.modules.push("SingleExec");
    moduleData.args.push("0x");
  }
  moduleData.modules.push("Trigger");
  moduleData.args.push(encodeTrigger(trigger));

  const request: AutomationRequest = {
    transaction,
    triggerResolverTree,
    moduleData,
    maxExecutions: maxExecutions ?? MaxUint256,
    deadline: deadline ?? MaxUint256,
    approvers,
    feeToken,
  };

  return await createStartOnchainAutomationTx({
    chainId,
    safeAddress,
    nonce,
    request,
  });
};

export const createCancelAutomationTx = async ({
  chainId,
  safeAddress,
  nonce,
  automationNonce,
  taskId,
}: {
  chainId: ChainId;
  safeAddress: Address;
  nonce: bigint;
  automationNonce: bigint;
  taskId: string;
}): Promise<HashedSafeTransaction> => {
  const data = encodeAutomationManagerAction({
    type: CANCEL_AUTOMATION_TAG,
    automationNonce,
    taskId,
    safe: safeAddress,
  });
  const cancelAutomationData = {
    nonce: Number(nonce),
    operation: OperationType.Call,
    to: getContractAddress(chainId, "automationManager"),
    value: "0",
    data,
  };
  return await createSafeTx(chainId, safeAddress, cancelAutomationData);
};

export const pauseAutomation = async ({
  chainId,
  safeAddress,
  automationNonce,
  signer,
}: {
  chainId: ChainId;
  safeAddress: Address;
  automationNonce: bigint;
  signer: Signer;
}) => {
  const automationManagerAddress = getContractAddress(
    chainId,
    "automationManager",
  );
  return AutomationManager__factory.connect(
    automationManagerAddress,
    signer,
  ).pauseAutomation(safeAddress, automationNonce);
};

export const unpauseAutomation = async ({
  chainId,
  safeAddress,
  automationNonce,
  signer,
}: {
  chainId: ChainId;
  safeAddress: Address;
  automationNonce: bigint;
  signer: Signer;
}) => {
  const automationManagerAddress = getContractAddress(
    chainId,
    "automationManager",
  );
  return AutomationManager__factory.connect(
    automationManagerAddress,
    signer,
  ).unpauseAutomation(safeAddress, automationNonce);
};

export const getAutomationHash = (
  safeAddress: string,
  automationNonce: bigint,
  transaction: Tx,
): TransactionHash => {
  const encoded = defaultAbiCoder.encode(
    ["address", "uint256", "tuple(address, bytes, uint256, uint8)"],
    [
      safeAddress,
      automationNonce,
      [
        transaction.to,
        transaction.data,
        transaction.value,
        transaction.operation,
      ],
    ],
  );

  return TransactionHash.ofStringOrThrow(ethers.keccak256(encoded));
};

// ref: https://github.com/safe-global/safe-smart-account/blob/main/contracts/libraries/MultiSend.sol#L20-%23L25
export const encodeMultisendTx = (transaction: Tx): string =>
  // instead of using defaultAbiCoder.encode, we use solidityPacked because MultiSend.sol
  // expects data to be packed for gas efficiency, learn more in reference above
  ethers.solidityPacked(
    ["uint8", "address", "uint256", "uint256", "bytes"],
    [
      transaction.operation,
      transaction.to,
      transaction.value,
      // data is hex encoded, so we need to substract the 0x prefix and divide by 2 to get the byte length
      (transaction.data.length - 2) / 2,
      transaction.data,
    ],
  );
